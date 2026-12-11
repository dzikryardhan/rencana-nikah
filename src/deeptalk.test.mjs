// node --experimental-strip-types src/deeptalk.test.mjs
import assert from 'node:assert'
import { defaultTopics, bothAnswered, isAgreed, setuju } from './deeptalk.ts'

const t = defaultTopics(), ids = t.map(x => x.id)
assert(t.length >= 80, 'bank topik harus banyak')
assert.equal(new Set(ids).size, ids.length, 'ID topik harus unik')
assert.deepEqual(ids, defaultTopics().map(x => x.id), 'ID harus sama di setiap HP')

assert(!bothAnswered({ id: 'x', cat: 'c', q: 'q', a1: 'ya', a2: '  ' }), 'jawaban kosong/spasi tidak dihitung')
assert(bothAnswered({ id: 'x', cat: 'c', q: 'q', a1: 'ya', a2: 'oke' }))

let d = { id: 'd', title: 'Tinggal di mana', agreedBy: [], createdAt: '' }
d = { ...d, ...setuju(d, 'p1', '2026-12-11') }
assert(!isAgreed(d) && d.agreedAt === undefined, 'satu setuju belum disepakati')
d = { ...d, ...setuju(d, 'p1', '2026-12-11') }
assert.deepEqual(d.agreedBy, ['p1'], 'setuju dua kali oleh orang sama tidak menggandakan')
d = { ...d, ...setuju(d, 'p2', '2026-12-12') }
assert(isAgreed(d) && d.agreedAt === '2026-12-12', 'dua setuju = disepakati')
console.log('OK', t.length, 'topik')
