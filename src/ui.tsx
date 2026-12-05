import { useEffect, useState, type ReactNode } from 'react'
import { X, Trash2 } from 'lucide-react'
import { cx, pct } from './lib'

export function Modal({ title, onClose, children, wide }: { title: string; onClose: () => void; children: ReactNode; wide?: boolean }) {
  useEffect(() => { const h = (e: KeyboardEvent) => e.key === 'Escape' && onClose(); window.addEventListener('keydown', h); document.body.style.overflow = 'hidden'; return () => { window.removeEventListener('keydown', h); document.body.style.overflow = '' } }, [onClose])
  return (
    <div className="fixed inset-0 z-[60] flex items-end sm:items-center justify-center bg-ink/40 backdrop-blur-sm p-0 sm:p-4" onMouseDown={e => e.target === e.currentTarget && onClose()}>
      <div role="dialog" aria-modal="true" aria-label={title} className={cx('bg-cream w-full rounded-t-[2rem] sm:rounded-[2rem] shadow-2xl max-h-[92vh] flex flex-col animate-rise', wide ? 'sm:max-w-2xl' : 'sm:max-w-lg')}>
        <div className="flex items-center justify-between px-6 pt-5 pb-3"><h3 className="h-display text-xl">{title}</h3><button className="btn-icon" onClick={onClose} aria-label="Tutup"><X size={18} /></button></div>
        <div className="overflow-y-auto px-6 pb-6 pt-1">{children}</div>
      </div>
    </div>
  )
}
export const Field = ({ label, children, className }: { label: string; children: ReactNode; className?: string }) => <label className={cx('block', className)}><span className="label">{label}</span>{children}</label>
export function MoneyInput({ value, onChange, ...r }: { value: number; onChange: (n: number) => void; placeholder?: string }) {
  return <div className="relative"><span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-xs font-semibold text-ink/40">Rp</span><input {...r} inputMode="numeric" className="input pl-10 num" value={value ? value.toLocaleString('id-ID') : ''} onChange={e => onChange(Number(e.target.value.replace(/\D/g, '')) || 0)} /></div>
}
export function Progress({ value, tone = 'sage', h = 'h-2' }: { value: number; tone?: 'sage' | 'rose' | 'gold' | 'red'; h?: string }) {
  const c = { sage: 'from-sage-400 to-sage-600', rose: 'from-rose-200 to-rose-500', gold: 'from-gold-100 to-gold-500', red: 'from-rose-400 to-rose-700' }[tone]
  return <div className={cx('w-full rounded-full bg-black/[.06] overflow-hidden', h)}><div className={cx('h-full rounded-full bg-gradient-to-r transition-all duration-700', c)} style={{ width: `${Math.max(0, Math.min(100, value))}%` }} /></div>
}
export const Ring = ({ value, size = 64, children }: { value: number; size?: number; children?: ReactNode }) => {
  const r = (size - 8) / 2, c = 2 * Math.PI * r
  return <div className="relative shrink-0" style={{ width: size, height: size }}><svg width={size} height={size} className="-rotate-90"><circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="#0000000f" strokeWidth="6" /><circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="#6B8F68" strokeWidth="6" strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c * (1 - pct(value, 100) / 100)} className="transition-all duration-700" /></svg><div className="absolute inset-0 grid place-items-center text-xs font-bold num">{children ?? `${value}%`}</div></div>
}
export const Page = ({ title, sub, actions, children }: { title: string; sub?: string; actions?: ReactNode; children: ReactNode }) => (
  <div className="space-y-5"><div className="flex flex-wrap items-end justify-between gap-3"><div><h1 className="h-display text-3xl sm:text-4xl">{title}</h1>{sub && <p className="text-sm text-ink/60 mt-1">{sub}</p>}</div><div className="flex flex-wrap gap-2">{actions}</div></div>{children}</div>
)
export const Stat = ({ label, value, sub, tone }: { label: string; value: ReactNode; sub?: ReactNode; tone?: string }) => <div className="card !p-4"><div className="text-[11px] font-semibold uppercase tracking-wide text-ink/50">{label}</div><div className={cx('h-display text-2xl mt-1 num', tone)}>{value}</div>{sub && <div className="text-xs text-ink/55 mt-0.5 num">{sub}</div>}</div>
export const Empty = ({ emoji, text }: { emoji: string; text: string }) => <div className="card text-center py-10 text-ink/55"><div className="text-4xl mb-2 animate-floaty">{emoji}</div><p className="text-sm">{text}</p></div>
export const Chips = <T extends string>({ value, onChange, options }: { value: T; onChange: (v: T) => void; options: { v: T; l: string }[] }) => (
  <div className="flex gap-1.5 overflow-x-auto pb-1 -mx-1 px-1">{options.map(o => <button key={o.v} onClick={() => onChange(o.v)} className={cx('badge !px-3 !py-1.5 whitespace-nowrap transition', value === o.v ? 'bg-ink text-white' : 'bg-white text-ink/70 hover:bg-black/5 border border-black/5')}>{o.l}</button>)}</div>
)
export function DelBtn({ onConfirm, label = 'Hapus' }: { onConfirm: () => void; label?: string }) {
  const [ask, setAsk] = useState(false)
  useEffect(() => { if (!ask) return; const t = setTimeout(() => setAsk(false), 3000); return () => clearTimeout(t) }, [ask])
  return ask ? <button className="btn !py-1 !px-3 bg-rose-600 text-white text-xs" onClick={() => { onConfirm(); setAsk(false) }}>Yakin hapus?</button> : <button className="btn-icon hover:!text-rose-600" aria-label={label} title={label} onClick={() => setAsk(true)}><Trash2 size={15} /></button>
}
export const DeadlineBadge = ({ days, done }: { days: number | null; done?: boolean }) => {
  if (days === null) return null
  if (done) return <span className="badge bg-sage-100 text-sage-700">Tercapai ✓</span>
  if (days < 0) return <span className="badge bg-rose-100 text-rose-700">Lewat {-days} hari</span>
  if (days === 0) return <span className="badge bg-rose-100 text-rose-700">Hari ini!</span>
  return <span className={cx('badge num', days < 30 ? 'bg-gold-100 text-yellow-800' : 'bg-sage-100 text-sage-700')}>H-{days}</span>
}
