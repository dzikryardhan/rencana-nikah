import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react'
import type { AppDataState, ListKey } from './types'
import { blank, starter, VERSION } from './starter'
import { uid } from './lib'

const KEY = 'rencana_nikah_rumahtangga_v1', PIN_KEY = 'rencana_nikah_pin', REV_KEY = 'rencana_nikah_rev'
export const migrate = (raw: any): AppDataState => {
  const b = blank()
  return { ...b, ...raw, profile: { ...b.profile, ...(raw?.profile || {}) }, market: { ...b.market, ...(raw?.market || {}) }, version: VERSION }
}
const load = (): AppDataState => { try { const r = localStorage.getItem(KEY); if (r) return migrate(JSON.parse(r)) } catch { /* data rusak: mulai dari contoh */ } return starter() }
const ls = (k: string) => { try { return localStorage.getItem(k) } catch { return null } }
const lsSet = (k: string, v: string | null) => { try { v === null ? localStorage.removeItem(k) : localStorage.setItem(k, v) } catch { /* abaikan */ } }

export type SyncStatus = 'off' | 'ok' | 'saving' | 'offline' | 'pin-salah' | 'error'
interface Probe { ok: boolean; error?: string; rev?: number; data?: AppDataState | null }
interface Ctx {
  data: AppDataState; setData: (d: AppDataState) => void
  upsert: <K extends ListKey>(k: K, item: Partial<AppDataState[K][number]> & { id?: string }) => void
  remove: (k: ListKey, id: string) => void
  setProfile: (p: Partial<AppDataState['profile']>) => void
  setMarket: (m: Partial<AppDataState['market']>) => void
  saveError: boolean
  files: { save: (id: string, data: string) => Promise<string | null>; get: (id: string) => Promise<string | null>; del: (id: string) => void }
  sync: { status: SyncStatus; on: boolean; notice: string; probe: (pin: string) => Promise<Probe>; connect: (pin: string, p: Probe, useServer: boolean) => Promise<string | null>; disconnect: () => void }
}
const C = createContext<Ctx>(null as never)
export const useApp = () => useContext(C)

const api = async (pin: string, method: 'GET' | 'PUT', qs = '', body?: unknown) => {
  const res = await fetch('/api/state' + qs, { method, headers: { 'x-pin': pin, ...(body ? { 'content-type': 'application/json' } : {}) }, body: body ? JSON.stringify(body) : undefined })
  let j: any = null; try { j = await res.json() } catch { /* bukan JSON: server tidak tersedia */ }
  return { status: res.status, j }
}

export function Provider({ children }: { children: ReactNode }) {
  const [data, setDataRaw] = useState<AppDataState>(load)
  const [saveError, setErr] = useState(false)
  const [pin, setPin] = useState<string | null>(() => ls(PIN_KEY))
  const [status, setStatus] = useState<SyncStatus>(() => (ls(PIN_KEY) ? 'ok' : 'off'))
  const [notice, setNotice] = useState('')
  const rev = useRef(Number(ls(REV_KEY) || 0)), skipPush = useRef(true), dirty = useRef(false), data$ = useRef(data)
  data$.current = data
  useEffect(() => { try { localStorage.setItem(KEY, JSON.stringify(data)); setErr(false) } catch { setErr(true) } }, [data])

  const fail = (s: number) => { setStatus(s === 401 ? 'pin-salah' : s === 0 ? 'offline' : 'error') }
  const adopt = (d: AppDataState, r: number) => { skipPush.current = true; dirty.current = false; rev.current = r; lsSet(REV_KEY, String(r)); setDataRaw(migrate(d)) }

  // dorong perubahan lokal ke server (debounce)
  useEffect(() => {
    if (!pin) return
    if (skipPush.current) { skipPush.current = false; return }
    dirty.current = true; setStatus('saving')
    const t = setTimeout(async () => {
      try {
        const { status: s, j } = await api(pin, 'PUT', '', { rev: rev.current, data: data$.current })
        if (s === 200) { rev.current = j.rev; lsSet(REV_KEY, String(j.rev)); dirty.current = false; setStatus('ok') }
        else if (s === 409 && j?.data) { adopt(j.data, j.rev); setStatus('ok'); setNotice('Data diperbarui dari pasangan — ulangi perubahan terakhir bila hilang.') }
        else fail(s)
      } catch { fail(0) }
    }, 800)
    return () => clearTimeout(t)
  }, [data, pin])

  // tarik perubahan pasangan
  useEffect(() => {
    if (!pin) return
    const pull = async () => {
      if (dirty.current || document.hidden) return
      try {
        const { status: s, j } = await api(pin, 'GET', `?since=${rev.current}`)
        if (s !== 200) return fail(s)
        setStatus('ok')
        if (j.changed && j.data && !dirty.current) adopt(j.data, j.rev)
      } catch { fail(0) }
    }
    pull(); const i = setInterval(pull, 5000); document.addEventListener('visibilitychange', pull)
    return () => { clearInterval(i); document.removeEventListener('visibilitychange', pull) }
  }, [pin])

  const pinRef = useRef(pin); pinRef.current = pin
  const files: Ctx['files'] = {
    save: async (id, d) => {
      let local = true; try { localStorage.setItem('rnf_' + id, d) } catch { local = false }
      const p = pinRef.current
      if (!p) return local ? null : 'Penyimpanan perangkat penuh. Aktifkan Sinkron Berdua atau hapus dokumen lama.'
      try { const r = await fetch('/api/file?id=' + id, { method: 'PUT', headers: { 'x-pin': p, 'content-type': 'application/json' }, body: JSON.stringify({ data: d }) }); if (r.ok) return null } catch { /* jatuh ke pesan di bawah */ }
      try { localStorage.removeItem('rnf_' + id) } catch { /* abaikan */ }
      return 'Gagal mengunggah file ke server. Coba lagi.'
    },
    get: async id => {
      const l = ls('rnf_' + id); if (l) return l
      const p = pinRef.current; if (!p) return null
      try { const r = await fetch('/api/file?id=' + id, { headers: { 'x-pin': p } }); if (!r.ok) return null; const j = await r.json(); lsSet('rnf_' + id, j.data); return j.data as string } catch { return null }
    },
    del: id => { lsSet('rnf_' + id, null); const p = pinRef.current; if (p) fetch('/api/file?id=' + id, { method: 'DELETE', headers: { 'x-pin': p } }).catch(() => {}) },
  }
  const setData = (d: AppDataState) => setDataRaw(d)
  const upsert: Ctx['upsert'] = (k, item) => setDataRaw(d => {
    const list = d[k] as any[]
    const i = item.id ? list.findIndex(x => x.id === item.id) : -1
    const next = i >= 0 ? list.map((x, j) => (j === i ? { ...x, ...item } : x)) : [...list, { ...item, id: uid(), createdAt: new Date().toISOString() }]
    return { ...d, [k]: next }
  })
  const remove: Ctx['remove'] = (k, id) => setDataRaw(d => ({ ...d, [k]: (d[k] as any[]).filter(x => x.id !== id), ...(k === 'savingsPlans' ? { savingsTransactions: d.savingsTransactions.filter(t => t.planId !== id) } : {}), ...(k === 'wallets' ? { moneyTx: d.moneyTx.filter(t => t.walletId !== id) } : {}) }))
  const setMarket = (m: Partial<AppDataState['market']>) => setDataRaw(d => ({ ...d, market: { ...d.market, ...m } }))
  const setProfile = (p: Partial<AppDataState['profile']>) => setDataRaw(d => ({ ...d, profile: { ...d.profile, ...p } }))

  const probe = useCallback(async (p: string): Promise<Probe> => {
    try {
      const { status: s, j } = await api(p, 'GET')
      if (s === 401) return { ok: false, error: 'PIN salah.' }
      if (s === 503) return { ok: false, error: 'PIN belum diatur di server (lihat langkah secret APP_PIN).' }
      if (s !== 200) return { ok: false, error: 'Server sinkron tidak tersedia. Pastikan membuka dari alamat Cloudflare, bukan pratinjau.' }
      return { ok: true, rev: j.rev, data: j.data }
    } catch { return { ok: false, error: 'Tidak bisa terhubung ke server sinkron.' } }
  }, [])
  const connect: Ctx['sync']['connect'] = async (p, pr, useServer) => {
    lsSet(PIN_KEY, p)
    if (pr.rev && pr.data && useServer) adopt(pr.data, pr.rev)
    else { // unggah data lokal (menimpa server bila ada)
      try { const { status: s, j } = await api(p, 'PUT', '', { rev: pr.rev || 0, data: data$.current }); if (s !== 200) return 'Gagal mengunggah data awal.'; rev.current = j.rev; lsSet(REV_KEY, String(j.rev)); skipPush.current = true } catch { return 'Gagal mengunggah data awal.' }
    }
    setPin(p); setStatus('ok'); return null
  }
  const disconnect = () => { lsSet(PIN_KEY, null); lsSet(REV_KEY, null); setPin(null); setStatus('off'); rev.current = 0 }

  return <C.Provider value={{ data, setData, upsert, remove, setProfile, setMarket, saveError, files, sync: { status, on: !!pin, notice, probe, connect, disconnect } }}>{children}</C.Provider>
}
