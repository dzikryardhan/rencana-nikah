import { useState } from 'react'
import { Plus, Minus, Pencil, History, Check, Landmark } from 'lucide-react'
import { useApp } from '../store'
import { hitungCountdown, tgl, rp, pct, planSaldo, katInfo, rekomendasi, cx } from '../lib'
import { Chips, Page, Stat, Progress, DeadlineBadge, DelBtn, Empty, Modal } from '../ui'
import { PlanModal, SetorModal } from './modals'
import AsetTab from './TabunganAset'
import { posisi, gram, usd } from '../lib'
import type { SavingsPlan, SavingsTransaction } from '../types'

const prTone = { tinggi: 'bg-rose-100 text-rose-700', sedang: 'bg-gold-100 text-yellow-800', rendah: 'bg-sage-100 text-sage-700' }
type Tab = 'plan' | 'emas' | 'usd'
const TABS: { v: Tab; l: string }[] = [{ v: 'plan', l: '💰 Plan & Target' }, { v: 'emas', l: '🪙 Emas' }, { v: 'usd', l: '💵 Dollar' }]
export default function Tabungan() {
  const [tab, setTab] = useState<Tab>('plan')
  const chips = <Chips value={tab} onChange={setTab} options={TABS} />
  if (tab === 'plan') return <PlanView tabs={chips} />
  return <Page title="Tabungan & Aset" sub="Emas per gram dan dollar, lengkap dengan untung/rugi.">{chips}<AsetTab kind={tab} /></Page>
}
function PlanView({ tabs }: { tabs: React.ReactNode }) {
  const { data, upsert, remove } = useApp()
  const [m, setM] = useState<null | { t: 'plan'; plan?: SavingsPlan } | { t: 'setor'; planId?: string; type?: 'setor' | 'tarik'; tx?: SavingsTransaction } | { t: 'riwayat'; planId?: string }>(null)
  const tx = data.savingsTransactions
  const saldo = (p: SavingsPlan) => planSaldo(p, tx)
  const total = data.savingsPlans.reduce((a, p) => a + saldo(p), 0)
  const gold = posisi(data.goldTx, data.market.goldPerGram), dol = posisi(data.usdTx, data.market.usdRate)
  const sorted = [...data.savingsPlans].sort((a, b) => a.deadline.localeCompare(b.deadline))
  const toggleMs = (p: SavingsPlan, id: string) => upsert('savingsPlans', { id: p.id, milestones: p.milestones!.map(x => x.id === id ? { ...x, done: !x.done } : x) })
  return (
    <Page title="Tabungan & Target" sub="Satu tempat untuk semua mimpi rumah tangga kalian." actions={<><button className="btn-primary" onClick={() => setM({ t: 'setor' })} disabled={!data.savingsPlans.length}><Plus size={15} /> Catat</button><button className="btn-rose" onClick={() => setM({ t: 'plan' })}><Plus size={15} /> Plan / Target Baru</button><button className="btn-ghost" onClick={() => setM({ t: 'riwayat' })}><History size={15} /> Riwayat</button></>}>
      {tabs}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <Stat label="Total Saldo Plan" value={rp(total)} tone="text-sage-700" />
        <Stat label="Emas" value={gram(gold.qty)} sub={data.market.goldPerGram ? `≈ ${rp(gold.nilai)}` : 'isi harga emas di tab Emas'} />
        <Stat label="Dollar" value={usd(dol.qty)} sub={data.market.usdRate ? `≈ ${rp(dol.nilai)}` : 'isi kurs di tab Dollar'} />
      </div>
      <MaharCard gold={gold} dol={dol} />
      {sorted.length === 0 && <Empty emoji="🌱" text="Belum ada plan. Mulai dengan tombol Plan / Target Baru." />}
      <div className="grid md:grid-cols-2 gap-4">
        {sorted.map(p => {
          const s = saldo(p), d = hitungCountdown(p.deadline), k = katInfo(p.category), done = p.isCompleted || (p.targetAmount > 0 && s >= p.targetAmount)
          const r = p.targetAmount && !done ? rekomendasi(p.targetAmount - s, p.deadline) : null
          const msDone = p.milestones?.filter(x => x.done).length || 0
          return (
            <div key={p.id} className={cx('card relative', d !== null && d < 0 && !done && 'ring-2 ring-rose-200')}>
              <div className="flex items-start gap-3">
                <div className="h-12 w-12 rounded-2xl bg-gradient-to-br from-rose-50 to-sage-100 grid place-items-center text-2xl">{k.emoji}</div>
                <div className="flex-1 min-w-0"><h3 className="font-bold leading-tight">{p.title}</h3><div className="flex flex-wrap gap-1.5 mt-1"><span className="badge bg-sage-50 text-sage-700">{k.label}</span><span className={cx('badge', prTone[p.priority])}>{p.priority}</span>{p.planType === 'umum' && <span className="badge bg-black/5">Plan Umum</span>}</div></div>
                <DeadlineBadge days={d} done={done} />
              </div>
              {p.targetAmount > 0 && <div className="mt-4"><div className="flex justify-between items-baseline"><span className="h-display text-xl num">{rp(s)}</span><span className="text-xs text-ink/50 num">dari {rp(p.targetAmount)} • {pct(s, p.targetAmount)}%</span></div><Progress value={pct(s, p.targetAmount)} tone={done ? 'sage' : d !== null && d < 0 ? 'red' : 'rose'} h="h-2.5" /></div>}
              <p className="text-xs text-ink/55 mt-2">Deadline {tgl(p.deadline, { hari: true })}{p.accountName && <> • <Landmark size={11} className="inline -mt-0.5" /> {p.accountName}</>}</p>
              {r && <div className="mt-2 rounded-2xl bg-sage-50 px-3 py-2 text-xs text-sage-900">💡 Nabung <b className="num">{rp(Math.ceil(r.bulan / 1000) * 1000)}/bulan</b> atau <b className="num">{rp(Math.ceil(r.minggu / 1000) * 1000)}/minggu</b></div>}
              {!!p.milestones?.length && <div className="mt-3"><div className="text-[11px] font-semibold text-ink/50 mb-1">Langkah ({msDone}/{p.milestones.length})</div><div className="space-y-1">{p.milestones.map(x => <label key={x.id} className="flex items-center gap-2 text-sm cursor-pointer"><input type="checkbox" className="accent-sage-600 h-4 w-4" checked={x.done} onChange={() => toggleMs(p, x.id)} /><span className={x.done ? 'line-through text-ink/40' : ''}>{x.title}</span></label>)}</div></div>}
              {p.notes && <p className="text-xs text-ink/55 mt-2 italic">“{p.notes}”</p>}
              <div className="flex flex-wrap items-center gap-1.5 mt-4 pt-3 border-t border-black/5">
                <button className="btn-primary !py-1.5 !px-3" onClick={() => setM({ t: 'setor', planId: p.id, type: 'setor' })}><Plus size={13} /> Setor</button>
                <button className="btn-ghost !py-1.5 !px-3" onClick={() => setM({ t: 'setor', planId: p.id, type: 'tarik' })}><Minus size={13} /> Tarik</button>
                {p.planType === 'umum' && <button className="btn-ghost !py-1.5 !px-3" onClick={() => upsert('savingsPlans', { id: p.id, isCompleted: !p.isCompleted })}><Check size={13} /> {p.isCompleted ? 'Buka lagi' : 'Selesai'}</button>}
                <span className="flex-1" />
                <button className="btn-icon" title="Riwayat" onClick={() => setM({ t: 'riwayat', planId: p.id })}><History size={15} /></button>
                <button className="btn-icon" title="Edit" onClick={() => setM({ t: 'plan', plan: p })}><Pencil size={15} /></button>
                <DelBtn onConfirm={() => remove('savingsPlans', p.id)} label="Hapus plan" />
              </div>
            </div>
          )
        })}
      </div>
      {m?.t === 'plan' && <PlanModal plan={m.plan} onClose={() => setM(null)} />}
      {m?.t === 'setor' && <SetorModal planId={m.planId} tx={m.tx ?? (m.type === 'tarik' ? ({ planId: m.planId, type: 'tarik', amount: 0, date: new Date().toISOString().slice(0, 10), contributor: 'Bersama' } as any) : undefined)} onClose={() => setM(null)} />}
      {m?.t === 'riwayat' && <Riwayat planId={m.planId} onClose={() => setM(null)} onEdit={t => setM({ t: 'setor', planId: t.planId, tx: t })} />}
    </Page>
  )
}
function Riwayat({ planId, onClose, onEdit }: { planId?: string; onClose: () => void; onEdit: (t: SavingsTransaction) => void }) {
  const { data, remove } = useApp()
  const list = data.savingsTransactions.filter(t => !planId || t.planId === planId).sort((a, b) => b.date.localeCompare(a.date))
  return (
    <Modal title="Riwayat Transaksi" onClose={onClose} wide>
      {!list.length && <p className="text-sm text-ink/50 py-6 text-center">Belum ada transaksi.</p>}
      <div className="space-y-2">{list.map(t => { const p = data.savingsPlans.find(x => x.id === t.planId); return (
        <div key={t.id} className="flex items-center gap-3 rounded-2xl bg-white p-3 border border-black/5">
          <div className={cx('h-9 w-9 grid place-items-center rounded-full text-white', t.type === 'setor' ? 'bg-sage-500' : 'bg-rose-500')}>{t.type === 'setor' ? <Plus size={16} /> : <Minus size={16} />}</div>
          <div className="flex-1 min-w-0"><div className="text-sm font-semibold truncate">{p?.title || 'Plan dihapus'}</div><div className="text-[11px] text-ink/50">{tgl(t.date, { short: true })} • {t.contributor}{t.notes && ` • ${t.notes}`}</div></div>
          <div className={cx('font-bold text-sm num', t.type === 'setor' ? 'text-sage-700' : 'text-rose-600')}>{t.type === 'setor' ? '+' : '−'}{rp(t.amount)}</div>
          <button className="btn-icon" onClick={() => onEdit(t)}><Pencil size={14} /></button><DelBtn onConfirm={() => remove('savingsTransactions', t.id)} />
        </div>) })}</div>
    </Modal>
  )
}

function MaharCard({ gold, dol }: { gold: { qty: number; nilai: number }; dol: { qty: number; nilai: number } }) {
  const { data } = useApp(); const m = data.market
  const tg = m.goldTarget || 0, tu = m.usdTarget || 0
  const kumpul = gold.nilai + dol.nilai, target = tg * (m.goldPerGram || 0) + tu * (m.usdRate || 0)
  return (
    <div className="card !p-4">
      <div className="flex items-baseline justify-between gap-2"><h3 className="font-bold">💍 Mahar</h3><span className="text-xs text-ink/50">Atur target di tab Emas / Dollar</span></div>
      <div className="mt-2 flex justify-between items-baseline"><span className="h-display text-2xl num">{rp(kumpul)}</span><span className="text-xs text-ink/50 num">{target > 0 ? `dari ${rp(target)} • ${pct(kumpul, target)}%` : 'terkumpul'}</span></div>
      {target > 0 && <Progress value={pct(kumpul, target)} tone="rose" h="h-2.5" />}
      <div className="grid grid-cols-2 gap-2 mt-3 text-xs text-ink/60 num">
        <div>🪙 Emas: <b>{gram(gold.qty)}</b>{tg > 0 && <> / {gram(tg)}</>}</div>
        <div>💵 Dollar: <b>{usd(dol.qty)}</b>{tu > 0 && <> / {usd(tu)}</>}</div>
      </div>
    </div>
  )
}
