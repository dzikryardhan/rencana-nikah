import { useState } from 'react'
import { Plus, Pencil, Banknote } from 'lucide-react'
import { useApp } from '../store'
import { rp, pct, tgl, hitungCountdown, cx } from '../lib'
import { Page, Stat, Progress, Chips, DelBtn, Empty, Modal, Field, MoneyInput } from '../ui'
import type { BudgetItem } from '../types'

const KAT = ['Gedung & Katering', 'Dekorasi & Pelaminan', 'Busana & Rias', 'Dokumentasi', 'Mahar', 'Undangan', 'Transport & Akomodasi', 'Perabotan', 'Elektronik', 'Renovasi', 'Lainnya']
const stTone = { belum: 'bg-black/5 text-ink/70', dp: 'bg-gold-100 text-yellow-800', lunas: 'bg-sage-100 text-sage-700' }
const stLbl = { belum: 'Belum Dibayar', dp: 'DP', lunas: 'Lunas' }
export default function Anggaran() {
  const { data, upsert, remove } = useApp()
  const [scope, setScope] = useState<'all' | 'pernikahan' | 'rumah_tangga'>('all')
  const [st, setSt] = useState<'all' | 'belum' | 'dp' | 'lunas'>('all')
  const [edit, setEdit] = useState<Partial<BudgetItem> | null>(null)
  const [pay, setPay] = useState<BudgetItem | null>(null)
  const list = data.budgetItems.filter(b => (scope === 'all' || b.scope === scope) && (st === 'all' || b.status === st))
  const sum = (f: (b: BudgetItem) => number) => list.reduce((a, b) => a + f(b), 0)
  const est = sum(b => b.estimatedAmount), act = sum(b => b.actualAmount || 0), paid = sum(b => b.paidAmount)
  const tagihan = sum(b => Math.max(0, (b.actualAmount || b.estimatedAmount) - b.paidAmount))
  const selisih = est - sum(b => b.actualAmount || b.estimatedAmount)
  const grouped = Object.entries(list.reduce<Record<string, BudgetItem[]>>((a, b) => ((a[b.category] ||= []).push(b), a), {}))
  return (
    <Page title="Anggaran" sub="Estimasi vs realisasi — jangan sampai over budget." actions={<button className="btn-rose" onClick={() => setEdit({ scope: scope === 'all' ? 'pernikahan' : scope, category: KAT[0], title: '', estimatedAmount: 0, actualAmount: 0, paidAmount: 0, status: 'belum' })}><Plus size={15} /> Tambah Pos</button>}>
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
        <Stat label="Estimasi" value={rp(est)} /><Stat label="Aktual / Deal" value={rp(act)} /><Stat label="Sudah Dibayar" value={rp(paid)} tone="text-sage-700" /><Stat label="Sisa Tagihan" value={rp(tagihan)} tone="text-rose-600" />
        <Stat label={selisih >= 0 ? 'Hemat' : 'Over Budget'} value={rp(Math.abs(selisih))} tone={selisih >= 0 ? 'text-sage-700' : 'text-rose-600'} />
      </div>
      <div className="card !p-4"><div className="flex justify-between text-xs font-semibold mb-1.5"><span>Progres pembayaran</span><span className="num">{pct(paid, act || est)}%</span></div><Progress value={pct(paid, act || est)} tone="rose" h="h-3" /></div>
      <div className="space-y-2"><Chips value={scope} onChange={setScope} options={[{ v: 'all', l: 'Semua' }, { v: 'pernikahan', l: 'Anggaran Pernikahan' }, { v: 'rumah_tangga', l: 'Anggaran Rumah Tangga' }]} /><Chips value={st} onChange={setSt} options={[{ v: 'all', l: 'Semua Status' }, { v: 'belum', l: 'Belum Dibayar' }, { v: 'dp', l: 'DP' }, { v: 'lunas', l: 'Lunas' }]} /></div>
      {!list.length && <Empty emoji="🧾" text="Belum ada pos anggaran." />}
      {grouped.map(([cat, items]) => (
        <section key={cat} className="space-y-2"><h3 className="text-xs font-bold uppercase tracking-widest text-ink/45 px-1">{cat}</h3>
          {items.map(b => { const eff = b.actualAmount || b.estimatedAmount, over = b.actualAmount > b.estimatedAmount && b.estimatedAmount > 0, due = hitungCountdown(b.dueDate); return (
            <div key={b.id} className="card !p-4"><div className="flex flex-wrap items-start gap-3"><div className="flex-1 min-w-[200px]"><div className="flex items-center gap-2 flex-wrap"><span className="font-bold">{b.title}</span><span className={cx('badge', stTone[b.status])}>{stLbl[b.status]}</span>{over && <span className="badge bg-rose-100 text-rose-700">Over {rp(b.actualAmount - b.estimatedAmount)}</span>}{b.dueDate && b.status !== 'lunas' && <span className={cx('badge', due! < 0 ? 'bg-rose-100 text-rose-700' : 'bg-black/5')}>Jatuh tempo {tgl(b.dueDate, { short: true })}</span>}</div>{(b.vendorName || b.notes) && <p className="text-xs text-ink/50 mt-0.5">{b.vendorName}{b.vendorName && b.notes && ' • '}{b.notes}</p>}</div>
              <div className="grid grid-cols-3 gap-4 text-right text-xs num"><div><div className="text-ink/45">Estimasi</div><b>{rp(b.estimatedAmount)}</b></div><div><div className="text-ink/45">Realisasi</div><b>{b.actualAmount ? rp(b.actualAmount) : '-'}</b></div><div><div className="text-ink/45">Sisa</div><b className="text-rose-600">{rp(Math.max(0, eff - b.paidAmount))}</b></div></div></div>
              <div className="flex items-center gap-3 mt-3"><div className="flex-1"><Progress value={pct(b.paidAmount, eff)} tone={b.status === 'lunas' ? 'sage' : 'rose'} h="h-1.5" /><div className="text-[11px] text-ink/50 num mt-0.5">Dibayar {rp(b.paidAmount)}</div></div>
                {b.status !== 'lunas' && <button className="btn-ghost !py-1 !px-3 text-xs" onClick={() => setPay(b)}><Banknote size={13} /> Catat Pembayaran</button>}<button className="btn-icon" onClick={() => setEdit(b)}><Pencil size={14} /></button><DelBtn onConfirm={() => remove('budgetItems', b.id)} /></div></div>) })}
        </section>))}
      {edit && <BudgetModal item={edit} onClose={() => setEdit(null)} onSave={i => { upsert('budgetItems', i as any); setEdit(null) }} />}
      {pay && <PayModal b={pay} onClose={() => setPay(null)} onSave={add => { const paid = pay.paidAmount + add, eff = pay.actualAmount || pay.estimatedAmount; upsert('budgetItems', { id: pay.id, paidAmount: paid, status: paid >= eff ? 'lunas' : paid > 0 ? 'dp' : 'belum' }); setPay(null) }} />}
    </Page>
  )
}
function PayModal({ b, onClose, onSave }: { b: BudgetItem; onClose: () => void; onSave: (n: number) => void }) {
  const sisa = Math.max(0, (b.actualAmount || b.estimatedAmount) - b.paidAmount); const [n, setN] = useState(sisa)
  return <Modal title="Catat Pembayaran" onClose={onClose}><div className="space-y-3"><p className="text-sm">{b.title} — sisa <b className="num">{rp(sisa)}</b></p><Field label="Nominal dibayar"><MoneyInput value={n} onChange={setN} /></Field><div className="flex gap-2"><button className="btn-ghost" onClick={() => setN(sisa)}>Lunasi</button><button className="btn-primary flex-1" disabled={!n} onClick={() => onSave(n)}>Simpan</button></div></div></Modal>
}
function BudgetModal({ item, onClose, onSave }: { item: Partial<BudgetItem>; onClose: () => void; onSave: (b: Partial<BudgetItem>) => void }) {
  const [f, setF] = useState(item); const [err, setErr] = useState('')
  const go = () => { if (!f.title?.trim()) return setErr('Nama item wajib diisi'); const eff = f.actualAmount || f.estimatedAmount || 0; const paid = f.paidAmount || 0; onSave({ ...f, status: paid <= 0 ? 'belum' : eff > 0 && paid >= eff ? 'lunas' : 'dp' }) }
  return (
    <Modal title={item.id ? 'Edit Pos Anggaran' : 'Tambah Pos Anggaran'} onClose={onClose} wide><div className="space-y-3">
      <div className="grid grid-cols-2 gap-3"><Field label="Lingkup"><select className="input" value={f.scope} onChange={e => setF({ ...f, scope: e.target.value as any })}><option value="pernikahan">Pernikahan</option><option value="rumah_tangga">Rumah Tangga</option></select></Field><Field label="Kategori"><input className="input" list="kat-ang" value={f.category} onChange={e => setF({ ...f, category: e.target.value })} /><datalist id="kat-ang">{KAT.map(k => <option key={k} value={k} />)}</datalist></Field></div>
      <div className="grid grid-cols-2 gap-3"><Field label="Nama Item"><input className="input" value={f.title} onChange={e => setF({ ...f, title: e.target.value })} autoFocus /></Field><Field label="Vendor"><input className="input" value={f.vendorName || ''} onChange={e => setF({ ...f, vendorName: e.target.value })} /></Field></div>
      <div className="grid grid-cols-3 gap-3"><Field label="Estimasi"><MoneyInput value={f.estimatedAmount || 0} onChange={n => setF({ ...f, estimatedAmount: n })} /></Field><Field label="Realisasi"><MoneyInput value={f.actualAmount || 0} onChange={n => setF({ ...f, actualAmount: n })} /></Field><Field label="Sudah Dibayar"><MoneyInput value={f.paidAmount || 0} onChange={n => setF({ ...f, paidAmount: n })} /></Field></div>
      <div className="grid grid-cols-2 gap-3"><Field label="Jatuh Tempo"><input type="date" className="input" value={f.dueDate || ''} onChange={e => setF({ ...f, dueDate: e.target.value })} /></Field><Field label="Catatan"><input className="input" value={f.notes || ''} onChange={e => setF({ ...f, notes: e.target.value })} /></Field></div>
      {err && <p className="text-sm text-rose-600">{err}</p>}<button className="btn-primary w-full" onClick={go}>Simpan</button></div></Modal>
  )
}
