// API sinkron berdua: satu baris JSON di D1, dijaga PIN bersama (secret APP_PIN).
// shortcut: last-write-wins per seluruh data (dengan cek rev), tanpa merge per item; upgrade bila sering bentrok.
interface Env { DB: any; ASSETS: { fetch: (r: Request) => Promise<Response> }; APP_PIN?: string }
const MAX = 1_500_000
let ready = false
const json = (b: unknown, status = 200) => new Response(JSON.stringify(b), { status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } })
const sha = async (s: string) => new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)))
async function pinOk(given: string, real: string) { const a = await sha(given), b = await sha(real); return (crypto.subtle as any).timingSafeEqual(a, b) }

export default {
  async fetch(req: Request, env: Env): Promise<Response> {
    const url = new URL(req.url)
    if (url.pathname !== '/api/state' && url.pathname !== '/api/file') return env.ASSETS.fetch(req)
    if (!env.APP_PIN) return json({ error: 'PIN belum diatur di server' }, 503)
    if (!(await pinOk(req.headers.get('x-pin') || '', env.APP_PIN))) return json({ error: 'PIN salah' }, 401)
    if (!ready) {
      await env.DB.prepare('CREATE TABLE IF NOT EXISTS state (id INTEGER PRIMARY KEY CHECK (id = 1), rev INTEGER NOT NULL, data TEXT NOT NULL)').run()
      await env.DB.prepare("INSERT OR IGNORE INTO state (id, rev, data) VALUES (1, 0, '{}')").run()
      await env.DB.prepare('CREATE TABLE IF NOT EXISTS files (id TEXT PRIMARY KEY, data TEXT NOT NULL)').run()
      ready = true
    }
    if (url.pathname === '/api/file') {
      const id = url.searchParams.get('id') || ''
      if (!/^[\w-]{4,40}$/.test(id)) return json({ error: 'ID file tidak valid' }, 400)
      if (req.method === 'GET') { const r = await env.DB.prepare('SELECT data FROM files WHERE id = ?').bind(id).first(); return r ? json({ data: r.data }) : json({ error: 'Tidak ada' }, 404) }
      if (req.method === 'DELETE') { await env.DB.prepare('DELETE FROM files WHERE id = ?').bind(id).run(); return json({ ok: true }) }
      if (req.method === 'PUT') {
        const text = await req.text(); if (text.length > 1_200_000) return json({ error: 'File terlalu besar' }, 413)
        let b: any; try { b = JSON.parse(text) } catch { return json({ error: 'JSON tidak valid' }, 400) }
        if (typeof b?.data !== 'string' || !b.data.startsWith('data:image/')) return json({ error: 'Hanya gambar' }, 400)
        await env.DB.prepare('INSERT OR REPLACE INTO files (id, data) VALUES (?, ?)').bind(id, b.data).run(); return json({ ok: true })
      }
      return json({ error: 'Metode tidak didukung' }, 405)
    }
    const row = async () => env.DB.prepare('SELECT rev, data FROM state WHERE id = 1').first()
    if (req.method === 'GET') {
      const r = await row()
      if (url.searchParams.get('since') === String(r.rev)) return json({ rev: r.rev, changed: false })
      return json({ rev: r.rev, changed: true, data: r.rev === 0 ? null : JSON.parse(r.data) })
    }
    if (req.method === 'PUT') {
      const text = await req.text()
      if (text.length > MAX) return json({ error: 'Data terlalu besar (kecilkan foto)' }, 413)
      let body: any
      try { body = JSON.parse(text) } catch { return json({ error: 'JSON tidak valid' }, 400) }
      if (!body || typeof body.rev !== 'number' || !body.data || typeof body.data !== 'object' || !Array.isArray(body.data.savingsPlans)) return json({ error: 'Format data salah' }, 400)
      const res = await env.DB.prepare('UPDATE state SET rev = rev + 1, data = ? WHERE id = 1 AND rev = ?').bind(JSON.stringify(body.data), body.rev).run()
      const r = await row()
      if (!res.meta.changes) return json({ rev: r.rev, conflict: true, data: r.rev === 0 ? null : JSON.parse(r.data) }, 409)
      return json({ rev: r.rev })
    }
    return json({ error: 'Metode tidak didukung' }, 405)
  },
}
