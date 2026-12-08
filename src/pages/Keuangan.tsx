import { useState } from 'react'
import { Plus, Pencil, ArrowDownLeft, ArrowUpRight } from 'lucide-react'
import { useApp } from '../store'
import { rp, tgl, todayStr, bulanIni, bulanLalu, pct, cx } from '../lib'
import { Page, Stat, Progress, Chips, DelBtn, Empty, Modal, Field, MoneyInput } from '../ui'
import type { Wallet, MoneyTx, Owner, AppProfile } from '../types'
import Pengingat from './Pengingat'

const KIND: Record<Wallet['kind'], string> = { tunai: '💵 Tunai', bank: '🏦 Rekening Bank', ewallet: '📱 E-Wallet', lainnya: '👛 Lainnya' }
const BANK = ['BCA', 'Mandiri', 'BRI', 'BNI', 'BSI', 'CIMB Niaga', 'BTN', 'Permata', 'Bank Muamalat', 'Jago', 'SeaBank', 'blu', 'Jenius', 'DANA', 'GoPay', 'OVO', 'ShopeePay']
export const OWNERS: Owner[] = ['p1', 'p2', 'bersama']
export const pemilik = (w: Wallet): Owner => w.owner || 'bersama'
export const namaPemilik = (o: Owner, p: AppProfile) => (o === 'p1' ? p.partner1Name : o === 'p2' ? p.partner2Name : 'Bersama')
const KAT_OUT = ['Makan & Minum', 'Transport', 'Belanja', 'Tagihan & Cicilan', 'Pernikahan', 'Keluarga', 'Kesehatan', 'Hiburan', 'Sedekah & Zakat', 'Lainnya']
const KAT_IN = ['Gaji', 'Usaha / Freelance', 'Hadiah', 'Dari Tabungan', 'Lainnya']
export const saldoDompet = (w: Wallet, tx: MoneyTx[]) => w.openingBalance + tx.filter(t => t.walletId === w.id).reduce((a, t) => a + (t.type === 'masuk' ? t.amount : -t.amount), 0)

export default function Keuangan() {
  const { data, upsert, remove } = useApp()
  const [per, setPer] = useState<'ini' | 'lalu' | 'all'>('ini'); const [wf, setWf] = useState('all'); const [tf, setTf] = useState<'all' | 'masuk' | 'keluar'>('all')
  const [tx, setTx] = useState<Partial<MoneyTx> | null>(null); const [w, setW] = useState<Partial<Wallet> | null>(null)
  const [own, setOwn] = useState<'all' | Owner>('all')
  const wallets = data.wallets.filter(x => own === 'all' || pemilik(x) === own)
  const milik = new Set(wallets.map(x => x.id))
  const nama = (o: Owner) => namaPemilik(o, data.profile)
  const jumlah = (l: Wallet[]) => l.reduce((a, x) => a + saldoDompet(x, data.moneyTx), 0)
  const inPer = (d: string) => per === 'all' || d.startsWith(per === 'ini' ? bulanIni() : bulanLalu())
  const range = data.moneyTx.filter(t => inPer(t.date) && (own === 'all' || milik.has(t.walletId)))
  const masuk = range.filter(t => t.type === 'masuk').reduce((a, t) => a + t.amount, 0), keluar = range.filter(t => t.type === 'keluar').reduce((a, t) => a + t.amount, 0)
  const total = jumlah(wallets)
  const byCat = Object.entries(range.filter(t => t.type === 'keluar').reduce<Record<string, number>>((a, t) => ((a[t.category] = (a[t.category] || 0) + t.amount), a), {})).sort((a, b) => b[1] - a[1])
  const list = range.filter(t => (wf === 'all' || t.walletId === wf) && (tf === 'all' || t.type === tf)).sort((a, b) => b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt))
  const wName = (id: string) => { const x = data.wallets.find(y => y.id === id); return x ? `${x.name} · ${namaPemilik(pemilik(x), data.profile)}` : 'Dompet dihapus' }
  const open = (type: 'masuk' | 'keluar') => setTx({ type, walletId: [...wallets].sort((a, b) => saldoDompet(b, data.moneyTx) - saldoDompet(a, data.moneyTx))[0]?.id, amount: 0, date: todayStr(), category: type === 'keluar' ? KAT_OUT[0] : KAT_IN[0], description: '' })
  return (
    <Page title="Keuangan" sub="Uang yang dimiliki sekarang (di luar tabungan) dan ke mana saja uangnya dipakai." actions={<><button className="btn-rose" onClick={() => open('keluar')} disabled={!wallets.length}><ArrowUpRight size={15} /> Pengeluaran</button><button className="btn-primary" onClick={() => open('masuk')} disabled={!wallets.length}><ArrowDownLeft size={15} /> Pemasukan</button></>}>
      <Chips value={own} onChange={o => { setOwn(o); setWf('all') }} options={[{ v: 'all', l: 'Semua' }, ...OWNERS.map(o => ({ v: o, l: nama(o) }))]} />
      {own === 'all' && <div className="grid grid-cols-3 gap-2">{OWNERS.map(o => <Stat key={o} label={nama(o)} value={<span className="text-base sm:text-2xl">{rp(jumlah(data.wallets.filter(x => pemilik(x) === o)))}</span>} />)}</div>}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3"><Stat label="Uang Dimiliki Sekarang" value={rp(total)} tone={total < 0 ? 'text-rose-600' : 'text-sage-700'} sub={`${wallets.length} dompet / rekening`} /><Stat label="Pemasukan" value={rp(masuk)} sub={per === 'ini' ? 'bulan ini' : per === 'lalu' ? 'bulan lalu' : 'semua waktu'} /><Stat label="Pengeluaran" value={rp(keluar)} tone="text-rose-600" /><Stat label="Selisih" value={`${masuk - keluar >= 0 ? '+' : '−'}${rp(Math.abs(masuk - keluar))}`} tone={masuk - keluar >= 0 ? 'text-sage-700' : 'text-rose-600'} /></div>

      <section className="space-y-2"><div className="flex items-center justify-between"><h2 className="h-display text-xl">Dompet & Rekening</h2><button className="btn-ghost !py-1.5" onClick={() => setW({ name: '', kind: 'bank', owner: own === 'all' ? 'p1' : own, openingBalance: 0 })}><Plus size={14} /> Tambah</button></div>
        {!wallets.length && <Empty emoji="👛" text="Tambahkan dompet atau rekening dulu, lalu isi saldo awalnya." />}
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">{wallets.map(x => { const s = saldoDompet(x, data.moneyTx); return (
          <div key={x.id} className="card !p-4"><div className="flex items-start justify-between gap-2"><div><div className="font-bold">{x.name}</div><span className="badge bg-sage-50 text-sage-700 mt-1">{KIND[x.kind]}</span><span className="badge bg-rose-100 text-rose-700 mt-1 ml-1">{nama(pemilik(x))}</span></div><div className="flex"><button className="btn-icon" onClick={() => setW(x)}><Pencil size={14} /></button><DelBtn onConfirm={() => remove('wallets', x.id)} /></div></div><div className={cx('h-display text-2xl mt-2 num', s < 0 && 'text-rose-600')}>{rp(s)}</div>{x.notes && <p className="text-xs text-ink/50 mt-1">{x.notes}</p>}</div>) })}</div></section>

      <div className="space-y-2"><Chips value={per} onChange={setPer} options={[{ v: 'ini', l: 'Bulan ini' }, { v: 'lalu', l: 'Bulan lalu' }, { v: 'all', l: 'Semua' }]} /></div>
      <section className="card"><h2 className="h-display text-xl mb-3">Uangnya habis dipakai apa saja?</h2>
        {!byCat.length ? <p className="text-sm text-ink/50">Belum ada pengeluaran pada periode ini.</p> : <div className="space-y-3">{byCat.map(([k, v]) => <div key={k}><div className="flex justify-between text-sm"><span className="font-semibold">{k}</span><span className="num">{rp(v)} <span className="text-ink/45">• {pct(v, keluar)}%</span></span></div><Progress value={pct(v, keluar)} tone="rose" h="h-2" /></div>)}</div>}</section>

      <section className="space-y-2"><h2 className="h-display text-xl">Riwayat</h2>
        <Chips value={tf} onChange={setTf} options={[{ v: 'all', l: 'Semua' }, { v: 'keluar', l: 'Pengeluaran' }, { v: 'masuk', l: 'Pemasukan' }]} />
        {wallets.length > 1 && <Chips value={wf} onChange={setWf} options={[{ v: 'all', l: 'Semua Dompet' }, ...wallets.map(x => ({ v: x.id, l: own === 'all' ? `${x.name} · ${nama(pemilik(x))}` : x.name }))]} />}
        {!list.length && <Empty emoji="🧾" text="Belum ada transaksi." />}
        {list.map(t => <div key={t.id} className="card !p-3 flex items-center gap-3">
          <div className={cx('h-9 w-9 grid place-items-center rounded-full text-white shrink-0', t.type === 'masuk' ? 'bg-sage-500' : 'bg-rose-500')}>{t.type === 'masuk' ? <ArrowDownLeft size={16} /> : <ArrowUpRight size={16} />}</div>
          <div className="min-w-0 flex-1"><div className="text-sm font-semibold truncate">{t.description || t.category}</div><div className="text-[11px] text-ink/50 truncate"><span className="badge bg-black/5 !py-0 mr-1">{t.category}</span>{tgl(t.date, { short: true })} • {wName(t.walletId)}</div></div>
          <div className={cx('font-bold text-sm num', t.type === 'masuk' ? 'text-sage-700' : 'text-rose-600')}>{t.type === 'masuk' ? '+' : '−'}{rp(t.amount)}</div>
          <button className="btn-icon" onClick={() => setTx(t)}><Pencil size={14} /></button><DelBtn onConfirm={() => remove('moneyTx', t.id)} /></div>)}</section>
      <Pengingat />
      {tx && <TxModal item={tx} onClose={() => setTx(null)} onSave={i => { upsert('moneyTx', i as any); setTx(null) }} />}
      {w && <WalletModal item={w} onClose={() => setW(null)} onSave={i => { upsert('wallets', i as any); setW(null) }} />}
    </Page>
  )
}
function TxModal({ item, onClose, onSave }: { item: Partial<MoneyTx>; onClose: () => void; onSave: (t: Partial<MoneyTx>) => void }) {
  const { data } = useApp(); const [f, setF] = useState(item); const [err, setErr] = useState('')
  const kat = f.type === 'keluar' ? KAT_OUT : KAT_IN
  const go = () => {
    if (!f.amount) return setErr('Nominal wajib diisi'); if (!f.walletId) return setErr('Pilih dompet'); if (!f.category?.trim()) return setErr('Isi kategori')
    const w = data.wallets.find(x => x.id === f.walletId)!; const prev = item.id && item.walletId === f.walletId ? (item.type === 'keluar' ? item.amount! : -item.amount!) : 0
    if (f.type === 'keluar' && f.amount > saldoDompet(w, data.moneyTx) + prev) return setErr(`Saldo ${w.name} tidak cukup. Tambah pemasukan atau ubah saldo awal dulu.`)
    onSave(f)
  }
  return <Modal title={item.id ? 'Edit Transaksi' : f.type === 'keluar' ? 'Catat Pengeluaran' : 'Catat Pemasukan'} onClose={onClose}><div className="space-y-3">
    <div className="grid grid-cols-2 gap-2 p-1 rounded-full bg-black/5">{(['keluar', 'masuk'] as const).map(t => <button key={t} onClick={() => setF({ ...f, type: t, category: t === 'keluar' ? KAT_OUT[0] : KAT_IN[0] })} className={cx('rounded-full py-2 text-sm font-semibold transition', f.type === t ? (t === 'masuk' ? 'bg-sage-600 text-white' : 'bg-rose-500 text-white') : 'text-ink/60')}>{t === 'keluar' ? '− Pengeluaran' : '+ Pemasukan'}</button>)}</div>
    <Field label="Nominal"><MoneyInput value={f.amount || 0} onChange={n => setF({ ...f, amount: n })} /></Field>
    <div className="grid grid-cols-2 gap-3"><Field label="Dompet / Rekening"><select className="input" value={f.walletId} onChange={e => setF({ ...f, walletId: e.target.value })}>{data.wallets.map(x => <option key={x.id} value={x.id}>{x.name} · {namaPemilik(pemilik(x), data.profile)}</option>)}</select></Field><Field label="Tanggal"><input type="date" className="input" value={f.date} onChange={e => setF({ ...f, date: e.target.value })} /></Field></div>
    <Field label="Kategori"><input className="input" list="kat-uang" value={f.category} onChange={e => setF({ ...f, category: e.target.value })} /><datalist id="kat-uang">{kat.map(k => <option key={k} value={k} />)}</datalist></Field>
    <Field label="Dipakai untuk apa? (keterangan)"><input className="input" value={f.description || ''} onChange={e => setF({ ...f, description: e.target.value })} placeholder="mis. Bensin, makan siang, bayar DP…" autoFocus /></Field>
    {err && <p className="text-sm text-rose-600">{err}</p>}<button className="btn-primary w-full" onClick={go}>Simpan</button></div></Modal>
}
function WalletModal({ item, onClose, onSave }: { item: Partial<Wallet>; onClose: () => void; onSave: (w: Partial<Wallet>) => void }) {
  const { data } = useApp(); const [f, setF] = useState(item); const [err, setErr] = useState('')
  return <Modal title={item.id ? 'Edit Dompet' : 'Tambah Dompet'} onClose={onClose}><div className="space-y-3">
    <div className="grid grid-cols-2 gap-3"><Field label="Nama bank / dompet"><input className="input" list="daftar-bank" value={f.name} onChange={e => setF({ ...f, name: e.target.value })} placeholder="mis. BCA, Dana, Dompet" autoFocus /><datalist id="daftar-bank">{BANK.map(b => <option key={b} value={b} />)}</datalist></Field><Field label="Jenis"><select className="input" value={f.kind} onChange={e => setF({ ...f, kind: e.target.value as any })}>{(Object.keys(KIND) as Wallet['kind'][]).map(k => <option key={k} value={k}>{KIND[k]}</option>)}</select></Field></div>
    <Field label="Milik siapa?"><select className="input" value={f.owner || 'bersama'} onChange={e => setF({ ...f, owner: e.target.value as Owner })}>{OWNERS.map(o => <option key={o} value={o}>{namaPemilik(o, data.profile)}</option>)}</select></Field>
    <Field label="Saldo awal (uang yang ada sekarang)"><MoneyInput value={f.openingBalance || 0} onChange={n => setF({ ...f, openingBalance: n })} /></Field>
    <Field label="Catatan"><input className="input" value={f.notes || ''} onChange={e => setF({ ...f, notes: e.target.value })} /></Field>
    {err && <p className="text-sm text-rose-600">{err}</p>}<button className="btn-primary w-full" onClick={() => f.name?.trim() ? onSave({ ...f, name: f.name.trim() }) : setErr('Nama wajib diisi')}>Simpan</button></div></Modal>
}
