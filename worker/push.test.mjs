// node --experimental-strip-types worker/push.test.mjs
import assert from 'node:assert'
import { kirimPengingat } from './index.ts'

let key; const subs = new Set(['https://push.example/ok', 'https://push.example/mati'])
const DB = { prepare: q => { let a = []; const s = {
  bind: (...x) => ((a = x), s),
  first: async () => key,
  all: async () => ({ results: [...subs].map(endpoint => ({ endpoint })) }),
  run: async () => { if (q.startsWith('INSERT OR IGNORE INTO push_key')) key ||= { pub: a[0], jwk: a[1] }; if (q.startsWith('DELETE FROM push_subs')) subs.delete(a[0]) },
}; return s } }

const sent = []
globalThis.fetch = async (url, o) => { sent.push(o); return new Response(null, { status: url.endsWith('mati') ? 410 : 201 }) }
await kirimPengingat({ DB })

assert.equal(sent.length, 2)
assert.deepEqual([...subs], ['https://push.example/ok'], 'langganan mati harus dihapus')
const [, jwt, k] = sent[0].headers.authorization.match(/^vapid t=(.+), k=(.+)$/)
const [h, p, sig] = jwt.split('.')
const pub = await crypto.subtle.importKey('raw', Buffer.from(k, 'base64url'), { name: 'ECDSA', namedCurve: 'P-256' }, false, ['verify'])
assert(await crypto.subtle.verify({ name: 'ECDSA', hash: 'SHA-256' }, pub, Buffer.from(sig, 'base64url'), Buffer.from(h + '.' + p)), 'tanda tangan JWT salah')
assert.equal(JSON.parse(Buffer.from(p, 'base64url')).aud, 'https://push.example')
console.log('OK')
