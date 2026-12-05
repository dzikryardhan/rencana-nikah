import { useState } from 'react'
import { Heart, CalendarHeart, HandCoins, Wallet, ListChecks, Gift, BookHeart, Plus, Camera, Pencil, Sparkles } from 'lucide-react'
import { useApp } from '../store'
import { APP_NAME } from '../brand'
import { hitungCountdown, tgl, rp, rpShort, pct, planSaldo, katInfo, cx, posisi } from '../lib'
import { saldoDompet } from './Keuangan'
import { Progress, Ring, DeadlineBadge } from '../ui'
import { ProfileModal, SetorModal, PlanModal } from './modals'

const nav = (h: string) => { location.hash = h.slice(1) }

export default function Dashboard() {
  const { data, upsert } = useApp()
  const { profile: p } = data
  const [modal, setModal] = useState<'profil' | 'setor' | 'plan' | null>(null)
  const hn = hitungCountdown(p.weddingDate), hl = hitungCountdown(p.engagementDate)
  const totalSaldo = data.savingsPlans.reduce((a, x) => a + planSaldo(x, data.savingsTransactions), 0)
  const emasV = posisi(data.goldTx, data.market.goldPerGram), usdV = posisi(data.usdTx, data.market.usdRate)
  const uangV = data.wallets.reduce((a, w) => a + saldoDompet(w, data.moneyTx), 0)
  const est = data.budgetItems.reduce((a, x) => a + x.estimatedAmount, 0), paid = data.budgetItems.reduce((a, x) => a + x.paidAmount, 0)
  const act = data.budgetItems.reduce((a, x) => a + (x.actualAmount || x.estimatedAmount), 0)
  const prepDone = data.prepTasks.filter(t => t.status === 'selesai').length
  const sesReady = data.seserahanItems.filter(s => s.status === 'siap_bawa').length
  const l = data.premaritalLessons, l1 = l.filter(x => x.checkedByPartner1).length, l2 = l.filter(x => x.checkedByPartner2).length
  const near = [...data.savingsPlans].filter(x => !x.isCompleted && x.deadline && planSaldo(x, data.savingsTransactions) < (x.targetAmount || Infinity)).sort((a, b) => a.deadline.localeCompare(b.deadline)).slice(0, 4)
  const tasks = data.prepTasks.filter(t => t.status !== 'selesai').sort((a, b) => (a.dueDate || '9').localeCompare(b.dueDate || '9')).slice(0, 5)
  const initials = [p.partner1Name, p.partner2Name].map(n => n.trim()[0] || '?').join(' & ')
  const phaseLbl = hn === null ? null : hn > 0 ? 'Menuju Hari Pernikahan' : hn === 0 ? 'Hari Pernikahan Tiba!' : 'Hari Menikah'

  return (
    <div className="space-y-5">
      {/* HERO */}
      <section className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-rose-500 via-rose-400 to-gold-400 text-white p-6 sm:p-9 shadow-glow animate-rise">
        <div className="absolute -right-16 -top-16 h-72 w-72 rounded-full bg-white/10 blur-2xl" /><div className="absolute -left-10 -bottom-20 h-64 w-64 rounded-full bg-sage-400/30 blur-3xl" />
        <div className="relative flex flex-col sm:flex-row items-center gap-6 sm:gap-9">
          <button onClick={() => setModal('profil')} className="group relative shrink-0" aria-label="Ubah foto pasangan">
            <div className="h-36 w-36 sm:h-44 sm:w-44 rounded-[2.5rem] rotate-3 group-hover:rotate-0 transition bg-white/20 p-1.5 shadow-2xl">
              {p.couplePhoto ? <img src={p.couplePhoto} alt="Foto pasangan" className="h-full w-full rounded-[2.1rem] object-cover" /> : <div className="h-full w-full rounded-[2.1rem] bg-white/25 grid place-items-center text-center"><div><div className="h-display text-3xl">{initials}</div><div className="text-[11px] font-semibold mt-1 inline-flex items-center gap-1"><Camera size={12} /> Upload Foto</div></div></div>}
            </div>
            <span className="absolute -bottom-1 -right-1 grid h-9 w-9 place-items-center rounded-full bg-white text-rose-600 shadow-lg"><Camera size={16} /></span>
          </button>
          <div className="text-center sm:text-left flex-1">
            <p className="text-xs uppercase tracking-[.2em] font-semibold text-white/80 inline-flex items-center gap-1.5"><Heart size={13} fill="currentColor" /> {APP_NAME} • Building Our Future Together</p>
            <h1 className="h-display text-3xl sm:text-4xl mt-1">{p.partner1Name} <span className="text-white/70">&</span> {p.partner2Name}</h1>
            {hn === null ? (
              <button onClick={() => setModal('profil')} className="mt-4 btn bg-white text-rose-600 hover:bg-white/90"><CalendarHeart size={16} /> Atur Tanggal Pernikahan</button>
            ) : (
              <div className="mt-2">
                <div className="flex items-baseline justify-center sm:justify-start gap-3">
                  <span className="h-display text-6xl sm:text-8xl leading-none num">{hn > 0 ? `H-${hn}` : hn === 0 ? '🎉' : `H+${-hn}`}</span>
                </div>
                <p className="text-lg font-semibold mt-1">{phaseLbl}</p>
                <p className="text-sm text-white/85">{tgl(p.weddingDate, { hari: true })}{p.weddingTime && ` • ${p.weddingTime} WIB`}{p.weddingLocation && ` • ${p.weddingLocation}`}</p>
              </div>
            )}
            <div className="mt-4 flex flex-wrap justify-center sm:justify-start gap-2">
              <span className="badge !text-xs !py-1.5 bg-white/20 backdrop-blur">
                {!p.engagementDate ? 'Tanggal lamaran belum diatur' : hl! > 0 ? <>💌 H-{hl} Menuju Lamaran • {tgl(p.engagementDate, { short: true })}</> : hl === 0 ? '💌 Lamaran hari ini!' : <>✅ Lamaran Selesai • {tgl(p.engagementDate, { short: true })}</>}
              </span>
              <button onClick={() => setModal('profil')} className="badge !text-xs !py-1.5 bg-white text-rose-600 hover:bg-white/90"><Pencil size={12} /> Edit Profil & Tanggal</button>
            </div>
          </div>
        </div>
      </section>

      {/* QUICK ACTIONS */}
      <div className="flex gap-2 overflow-x-auto pb-1">
        {[['+ Catat Tabungan', () => setModal('setor'), 'btn-primary'], ['+ Plan & Target', () => setModal('plan'), 'btn-ghost'], ['+ Seserahan', () => nav('/seserahan?baru'), 'btn-ghost'], ['+ Materi Pra-Nikah', () => nav('/pra-nikah?baru'), 'btn-ghost']].map(([t, f, c]: any) => <button key={t} onClick={f} className={cx(c, 'whitespace-nowrap')}>{t}</button>)}
      </div>

      {/* KPI */}
      <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-3">
        <Kpi to="/tabungan" icon={<HandCoins size={18} />} label="Tabungan" value={rpShort(totalSaldo + emasV.nilai + usdV.nilai)} sub={`${data.savingsPlans.length} plan${emasV.qty ? ` • ${emasV.qty.toLocaleString('id-ID', { maximumFractionDigits: 2 })} gr emas` : ''}`} />
        <Kpi to="/keuangan" icon={<Wallet size={18} />} label="Uang Dimiliki" value={rpShort(uangV)} sub="di luar tabungan" />
        <Kpi to="/anggaran" icon={<Wallet size={18} />} label="Anggaran" value={rpShort(paid)} sub={`dibayar • sisa ${rpShort(Math.max(0, act - paid))}`} bar={pct(paid, act)} tone="rose" />
        <Kpi to="/persiapan" icon={<ListChecks size={18} />} label="Persiapan" value={`${prepDone}/${data.prepTasks.length}`} sub="tugas selesai" bar={pct(prepDone, data.prepTasks.length)} />
        <Kpi to="/seserahan" icon={<Gift size={18} />} label="Seserahan" value={`${sesReady}/${data.seserahanItems.length}`} sub="item siap bawa" bar={pct(sesReady, data.seserahanItems.length)} tone="rose" />
        <Kpi to="/pra-nikah" icon={<BookHeart size={18} />} label="Ilmu Pra-Nikah" value={`${l1} • ${l2}`} sub={`dari ${l.length} materi (♂ • ♀)`} bar={pct(l1 + l2, l.length * 2)} tone="gold" />
      </div>

      <div className="grid lg:grid-cols-2 gap-5">
        <section className="card">
          <div className="flex items-center justify-between mb-3"><h2 className="h-display text-xl">⏳ Mendekati Deadline</h2><button className="text-xs font-semibold text-sage-700" onClick={() => nav('/tabungan')}>Lihat semua</button></div>
          <div className="space-y-3">{near.length === 0 && <p className="text-sm text-ink/50">Belum ada plan dengan deadline.</p>}
            {near.map(x => { const s = planSaldo(x, data.savingsTransactions); return (
              <div key={x.id} className="flex items-center gap-3"><div className="text-2xl">{katInfo(x.category).emoji}</div><div className="flex-1 min-w-0"><div className="flex items-center justify-between gap-2"><span className="font-semibold text-sm truncate">{x.title}</span><DeadlineBadge days={hitungCountdown(x.deadline)} /></div><Progress value={pct(s, x.targetAmount)} /><div className="text-[11px] text-ink/50 num mt-0.5">{rp(s)} / {rp(x.targetAmount)}</div></div></div>) })}
          </div>
        </section>
        <section className="card">
          <div className="flex items-center justify-between mb-3"><h2 className="h-display text-xl">✅ Tugas Terdekat</h2><button className="text-xs font-semibold text-sage-700" onClick={() => nav('/persiapan')}>Lihat semua</button></div>
          <div className="space-y-1.5">{tasks.length === 0 && <p className="text-sm text-ink/50 inline-flex items-center gap-1"><Sparkles size={14} /> Semua tugas selesai!</p>}
            {tasks.map(t => <label key={t.id} className="flex items-center gap-3 rounded-2xl px-2 py-2 hover:bg-black/[.03] cursor-pointer"><input type="checkbox" className="h-5 w-5 accent-sage-600" onChange={() => upsert('prepTasks', { id: t.id, status: 'selesai' })} /><span className="text-sm flex-1">{t.title}</span><span className="badge bg-sage-50 text-sage-700">{t.category}</span></label>)}
          </div>
        </section>
      </div>

      <section className="card">
        <div className="flex items-center justify-between mb-4"><h2 className="h-display text-xl">🏠 Tabungan Rumah Tangga</h2><button className="btn-primary !py-1.5" onClick={() => setModal('setor')}><Plus size={14} /> Setor Tabungan</button></div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {data.savingsPlans.map(x => { const s = planSaldo(x, data.savingsTransactions); return <button key={x.id} onClick={() => nav('/tabungan')} className="text-left rounded-2xl bg-cream hover:bg-white border border-black/5 p-3 transition hover:shadow-soft"><div className="flex items-center gap-2"><Ring value={pct(s, x.targetAmount)} size={46}><span className="text-base">{katInfo(x.category).emoji}</span></Ring><div className="min-w-0"><div className="text-sm font-semibold truncate">{katInfo(x.category).label}</div><div className="text-[11px] text-ink/50 num">{pct(s, x.targetAmount)}% • {rpShort(s)}</div></div></div></button> })}
        </div>
      </section>
      {modal === 'profil' && <ProfileModal onClose={() => setModal(null)} />}
      {modal === 'setor' && <SetorModal onClose={() => setModal(null)} />}
      {modal === 'plan' && <PlanModal onClose={() => setModal(null)} />}
    </div>
  )
}
const toneBar: any = { sage: 'sage', rose: 'rose', gold: 'gold' }
function Kpi({ to, icon, label, value, sub, bar, tone = 'sage' }: { to: string; icon: any; label: string; value: string; sub: string; bar?: number; tone?: 'sage' | 'rose' | 'gold' }) {
  return <button onClick={() => nav(to)} className="card !p-4 text-left hover:-translate-y-0.5 transition"><div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-ink/50">{icon}{label}</div><div className="h-display text-2xl mt-1.5 num">{value}</div><div className="text-[11px] text-ink/55 mb-2 num">{sub}</div>{bar !== undefined && <Progress value={bar} tone={toneBar[tone]} h="h-1.5" />}</button>
}
