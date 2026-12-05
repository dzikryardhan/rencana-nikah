import { useState } from 'react'
import { Heart, CheckCircle2, Circle, Wallet, Handshake, Target, ListChecks } from 'lucide-react'
import { useApp } from '../store'
import { hitungCountdown, tgl, todayStr, cx, rp, planSaldo, posisi, gram, usd } from '../lib'
import { Page, Chips } from '../ui'
import type { Phase } from '../types'

type Kind = 'acara' | 'tugas' | 'tagihan' | 'tabungan' | 'vendor'
interface Ev { id: string; date: string; title: string; sub?: string; kind: Kind; done?: boolean; est?: boolean; toggle?: () => void }
const OFFSET: Record<Phase, number> = { lamaran: 0, h_6_bulan: -182, h_3_bulan: -91, h_1_bulan: -30, h_1_minggu: -7, hari_h: 0, pasca_nikah: 7 }
const PHL: Record<Phase, string> = { lamaran: 'Lamaran', h_6_bulan: 'H-6 Bulan', h_3_bulan: 'H-3 Bulan', h_1_bulan: 'H-1 Bulan', h_1_minggu: 'H-1 Minggu', hari_h: 'Hari-H', pasca_nikah: 'Pasca Nikah' }
const shift = (d: string, n: number) => { const [y, m, dd] = d.split('-').map(Number); const t = new Date(y, m - 1, dd + n); return `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, '0')}-${String(t.getDate()).padStart(2, '0')}` }
const BULAN = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember']
const K: Record<Kind, { l: string; dot: string; icon: any }> = { acara: { l: 'Acara', dot: 'bg-rose-500', icon: Heart }, tugas: { l: 'Tugas', dot: 'bg-sage-600', icon: ListChecks }, tagihan: { l: 'Tagihan', dot: 'bg-gold-500', icon: Wallet }, tabungan: { l: 'Deadline Tabungan', dot: 'bg-sage-400', icon: Target }, vendor: { l: 'Vendor', dot: 'bg-ink', icon: Handshake } }

export default function Timeline() {
  const { data, upsert } = useApp()
  const [kind, setKind] = useState<'all' | Kind>('all'); const [hideDone, setHideDone] = useState(false)
  const p = data.profile
  const ev: Ev[] = []
  if (p.engagementDate) ev.push({ id: 'lam', date: p.engagementDate, title: 'Lamaran', sub: p.engagementLocation, kind: 'acara' })
  if (p.weddingDate) ev.push({ id: 'nikah', date: p.weddingDate, title: 'Hari Pernikahan 💍', sub: [p.weddingTime && p.weddingTime + ' WIB', p.weddingLocation].filter(Boolean).join(' • '), kind: 'acara' })
  data.prepTasks.forEach(t => {
    const base = t.phase === 'lamaran' ? p.engagementDate : p.weddingDate
    const date = t.dueDate || (base ? shift(base, t.phase === 'lamaran' ? 0 : OFFSET[t.phase]) : '')
    if (date) ev.push({ id: 't' + t.id, date, title: t.title, sub: `${t.category} • ${PHL[t.phase]}${t.pic ? ' • ' + t.pic : ''}`, kind: 'tugas', done: t.status === 'selesai', est: !t.dueDate, toggle: () => upsert('prepTasks', { id: t.id, status: t.status === 'selesai' ? 'belum' : 'selesai' }) })
  })
  data.budgetItems.forEach(b => { if (b.dueDate && b.status !== 'lunas') ev.push({ id: 'b' + b.id, date: b.dueDate, title: `Bayar: ${b.title}`, sub: `Sisa ${rp(Math.max(0, (b.actualAmount || b.estimatedAmount) - b.paidAmount))}`, kind: 'tagihan' }) })
  data.savingsPlans.forEach(s => { if (s.deadline) ev.push({ id: 's' + s.id, date: s.deadline, title: `Deadline: ${s.title}`, sub: s.targetAmount ? `Terkumpul ${rp(planSaldo(s, data.savingsTransactions))} / ${rp(s.targetAmount)}` : undefined, kind: 'tabungan', done: s.isCompleted || (s.targetAmount > 0 && planSaldo(s, data.savingsTransactions) >= s.targetAmount) }) })
  const mkt = data.market, gh = posisi(data.goldTx, mkt.goldPerGram).qty, uh = posisi(data.usdTx, mkt.usdRate).qty
  if (mkt.goldTarget && mkt.goldDeadline) ev.push({ id: 'tg', date: mkt.goldDeadline, title: `Target emas ${gram(mkt.goldTarget)}`, sub: `Terkumpul ${gram(gh)}`, kind: 'tabungan', done: gh >= mkt.goldTarget })
  if (mkt.usdTarget && mkt.usdDeadline) ev.push({ id: 'tu', date: mkt.usdDeadline, title: `Target dollar ${usd(mkt.usdTarget)}`, sub: `Terkumpul ${usd(uh)}`, kind: 'tabungan', done: uh >= mkt.usdTarget })
  data.vendors.forEach(v => { if (v.deadline && !['kontrak', 'lunas', 'batal'].includes(v.contractStatus)) ev.push({ id: 'v' + v.id, date: v.deadline, title: `Putuskan vendor: ${v.name}`, sub: v.category, kind: 'vendor' }) })
  const list = ev.filter(e => (kind === 'all' || e.kind === kind) && !(hideDone && e.done)).sort((a, b) => a.date.localeCompare(b.date) || a.title.localeCompare(b.title))
  const today = todayStr(); const idx = list.findIndex(e => e.date >= today)
  const nextIdx = list.findIndex(e => e.date >= today && !e.done)
  const rows: React.ReactNode[] = []; let lastMonth = ''
  list.forEach((e, i) => {
    const [y, m] = e.date.split('-'); const mk = `${BULAN[+m - 1]} ${y}`
    if (mk !== lastMonth) { lastMonth = mk; rows.push(<div key={'m' + mk} className="pt-4 pb-1 pl-1 text-xs font-bold uppercase tracking-widest text-ink/45">{mk}</div>) }
    if (i === idx || (idx === -1 && i === list.length)) rows.push(<div key="today" className="flex items-center gap-2 py-1"><span className="badge bg-rose-500 text-white">Hari ini • {tgl(today, { short: true })}</span><span className="h-px flex-1 bg-rose-300" /></div>)
    const d = hitungCountdown(e.date)!, late = d < 0 && !e.done, I = K[e.kind].icon
    rows.push(
      <div key={e.id} className={cx('flex gap-3 items-start min-w-0', e.done && 'opacity-50')}>
        <div className="flex flex-col items-center pt-1"><span className={cx('h-3.5 w-3.5 rounded-full ring-4 ring-cream', K[e.kind].dot, i === nextIdx && 'ring-rose-200 scale-125')} /></div>
        <div className={cx('card !p-3 flex-1 min-w-0 flex items-center gap-3', i === nextIdx && '!ring-2 ring-rose-200', late && '!ring-2 ring-rose-300')}>
          {e.toggle ? <button onClick={e.toggle} aria-label={e.done ? 'Tandai belum' : 'Tandai selesai'} className="shrink-0 text-sage-600">{e.done ? <CheckCircle2 size={22} /> : <Circle size={22} />}</button> : <I size={20} className="shrink-0 text-ink/40" />}
          <div className="min-w-0 flex-1"><div className={cx('font-semibold text-sm', e.done && 'line-through')}>{e.title}</div><div className="text-[11px] text-ink/50 truncate">{tgl(e.date, { hari: true, short: true })}{e.est && ' (perkiraan)'}{e.sub && ` • ${e.sub}`}</div></div>
          <span className={cx('badge num shrink-0', late ? 'bg-rose-100 text-rose-700' : d === 0 ? 'bg-rose-500 text-white' : d <= 30 && d > 0 ? 'bg-gold-100 text-yellow-800' : 'bg-black/5 text-ink/60')}>{e.done ? '✓' : d === 0 ? 'Hari ini' : d > 0 ? `H-${d}` : `Lewat ${-d}h`}</span>
        </div>
      </div>)
  })
  return (
    <Page title="Timeline" sub="Semua tanggal penting — acara, tugas, tagihan, vendor, dan deadline tabungan — berurutan.">
      <div className="space-y-2"><Chips value={kind} onChange={setKind} options={[{ v: 'all', l: 'Semua' }, ...(Object.keys(K) as Kind[]).map(k => ({ v: k, l: K[k].l }))]} /><label className="inline-flex items-center gap-2 text-sm cursor-pointer"><input type="checkbox" className="accent-sage-600 h-4 w-4" checked={hideDone} onChange={e => setHideDone(e.target.checked)} /> Sembunyikan yang selesai</label></div>
      {!p.weddingDate && <div className="card !bg-gold-100 text-sm">Atur tanggal pernikahan di Pengaturan agar tugas tanpa tanggal ikut tampil di timeline sesuai tahapnya.</div>}
      {list.length === 0 ? <div className="card text-center py-10 text-ink/55">Belum ada item pada timeline.</div> : <div className="relative"><div className="absolute left-[6px] top-6 bottom-3 w-px bg-black/10" /><div className="space-y-2.5 relative min-w-0">{rows}</div></div>}
    </Page>
  )
}
