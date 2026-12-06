import { useState } from 'react'
import { Plus, Pencil, ExternalLink, X, Link2 } from 'lucide-react'
import { useApp } from '../store'
import { uid, pct, safeUrl, hitungCountdown, tgl, cx } from '../lib'
import { Page, Progress, Chips, DelBtn, Empty, Modal, Field, DeadlineBadge } from '../ui'
import type { PersonalPlan } from '../types'

export default function RencanaPribadi() {
  const { data, upsert, remove } = useApp()
  const p = { p1: data.profile.partner1Name, p2: data.profile.partner2Name }
  const [who, setWho] = useState<'all' | 'p1' | 'p2'>('all'); const [edit, setEdit] = useState<Partial<PersonalPlan> | null>(null)
  const list = data.personalPlans.filter(x => who === 'all' || x.owner === who).sort((a, b) => (a.deadline || '9').localeCompare(b.deadline || '9'))
  return (
    <Page title="Plan Pribadi" sub="Target masing-masing: langkah, deadline, catatan, dan link info." actions={<button className="btn-rose" onClick={() => setEdit({ owner: who === 'p2' ? 'p2' : 'p1', title: '' })}><Plus size={15} /> Plan Baru</button>}>
      <Chips value={who} onChange={setWho} options={[{ v: 'all', l: 'Semua' }, { v: 'p1', l: `♂ ${p.p1}` }, { v: 'p2', l: `♀ ${p.p2}` }]} />
      {!list.length && <Empty emoji="🎯" text="Belum ada plan. Contoh: lanjut S2, daftar PNS, beasiswa." />}
      <div className="grid md:grid-cols-2 gap-4">{list.map(x => <PlanCard key={x.id} x={x} name={p[x.owner]} onEdit={() => setEdit(x)} onDel={() => remove('personalPlans', x.id)} save={u => upsert('personalPlans', { id: x.id, ...u })} />)}</div>
      {edit && <Form item={edit} p={p} onClose={() => setEdit(null)} onSave={i => { upsert('personalPlans', { steps: [], links: [], createdAt: new Date().toISOString(), ...i } as any); setEdit(null) }} />}
    </Page>
  )
}
function PlanCard({ x, name, onEdit, onDel, save }: { x: PersonalPlan; name: string; onEdit: () => void; onDel: () => void; save: (u: Partial<PersonalPlan>) => void }) {
  const [st, setSt] = useState(''), [sd, setSd] = useState(''), [lu, setLu] = useState(''), [lt, setLt] = useState(''), [err, setErr] = useState('')
  const done = x.steps.filter(s => s.done).length, all = x.steps.length, fin = all > 0 && done === all
  const addStep = () => { if (!st.trim()) return; save({ steps: [...x.steps, { id: uid(), text: st.trim(), done: false, deadline: sd || undefined }] }); setSt(''); setSd('') }
  const addLink = () => { const u = safeUrl(lu.trim()); if (!u) return setErr('Link tidak valid (harus http/https)'); setErr(''); save({ links: [...x.links, { id: uid(), title: lt.trim() || new URL(u).hostname, url: u }] }); setLu(''); setLt('') }
  return (
    <div className={cx('card flex flex-col gap-3', fin && 'ring-2 ring-sage-200')}>
      <div className="flex items-start gap-2"><div className="min-w-0 flex-1"><h3 className="font-bold leading-tight">{x.title}</h3><div className="flex flex-wrap gap-1 mt-1"><span className="badge bg-black/5">{x.owner === 'p1' ? '♂' : '♀'} {name}</span><DeadlineBadge days={hitungCountdown(x.deadline)} done={fin} />{x.deadline && <span className="badge bg-black/5">{tgl(x.deadline, { short: true })}</span>}</div></div>
        <button className="btn-icon" aria-label="Edit" onClick={onEdit}><Pencil size={15} /></button><DelBtn onConfirm={onDel} /></div>
      {x.notes && <p className="text-sm text-ink/70 whitespace-pre-line">{x.notes}</p>}
      {all > 0 && <div><div className="flex justify-between text-xs font-semibold mb-1"><span>Langkah</span><span className="num">{done}/{all}</span></div><Progress value={pct(done, all)} tone={fin ? 'sage' : 'rose'} /></div>}
      <div className="space-y-1.5">{x.steps.map(s => { const d = hitungCountdown(s.deadline); return (
        <div key={s.id} className="flex items-center gap-2 text-sm"><input type="checkbox" className="h-4 w-4 accent-sage-600 shrink-0" checked={s.done} onChange={() => save({ steps: x.steps.map(y => y.id === s.id ? { ...y, done: !y.done } : y) })} />
          <span className={cx('flex-1 min-w-0 break-words', s.done && 'line-through text-ink/40')}>{s.text}</span>{s.deadline && !s.done && <DeadlineBadge days={d} />}
          <button className="btn-icon !p-1" aria-label="Hapus langkah" onClick={() => save({ steps: x.steps.filter(y => y.id !== s.id) })}><X size={14} /></button></div>) })}
        <div className="flex gap-1.5"><input className="input !py-1.5 text-sm flex-1 min-w-0" placeholder="Tambah langkah…" value={st} onChange={e => setSt(e.target.value)} onKeyDown={e => e.key === 'Enter' && addStep()} /><input type="date" className="input !py-1.5 text-sm w-[8.5rem]" value={sd} onChange={e => setSd(e.target.value)} aria-label="Deadline langkah" /><button className="btn-primary !px-3" aria-label="Tambah langkah" onClick={addStep}><Plus size={15} /></button></div></div>
      <div className="border-t border-black/5 pt-3 space-y-1.5"><div className="label inline-flex items-center gap-1"><Link2 size={12} /> Link info ({x.links.length})</div>
        {x.links.map(l => <div key={l.id} className="flex items-center gap-2 text-sm"><a href={safeUrl(l.url) || '#'} target="_blank" rel="noopener noreferrer" className="flex-1 min-w-0 truncate text-sage-700 hover:underline inline-flex items-center gap-1"><ExternalLink size={12} className="shrink-0" />{l.title}</a><button className="btn-icon !p-1" aria-label="Hapus link" onClick={() => save({ links: x.links.filter(y => y.id !== l.id) })}><X size={14} /></button></div>)}
        <div className="flex gap-1.5"><input className="input !py-1.5 text-sm flex-1 min-w-0" placeholder="https://… (info beasiswa, dll)" value={lu} onChange={e => setLu(e.target.value)} /><input className="input !py-1.5 text-sm w-28" placeholder="Judul" value={lt} onChange={e => setLt(e.target.value)} /><button className="btn-primary !px-3" aria-label="Tambah link" onClick={addLink}><Plus size={15} /></button></div>{err && <p className="text-xs text-rose-600">{err}</p>}</div>
    </div>
  )
}
function Form({ item, p, onClose, onSave }: { item: Partial<PersonalPlan>; p: { p1: string; p2: string }; onClose: () => void; onSave: (i: Partial<PersonalPlan>) => void }) {
  const [f, setF] = useState(item); const [err, setErr] = useState('')
  return <Modal title={item.id ? 'Edit Plan' : 'Plan Baru'} onClose={onClose}><div className="space-y-3">
    <Field label="Untuk"><Chips value={f.owner || 'p1'} onChange={v => setF({ ...f, owner: v })} options={[{ v: 'p1', l: `♂ ${p.p1}` }, { v: 'p2', l: `♀ ${p.p2}` }]} /></Field>
    <Field label="Target / Judul"><input className="input" placeholder="mis. Lanjut S2, Daftar PNS" value={f.title || ''} onChange={e => setF({ ...f, title: e.target.value })} autoFocus /></Field>
    <Field label="Deadline (opsional)"><input type="date" className="input" value={f.deadline || ''} onChange={e => setF({ ...f, deadline: e.target.value || undefined })} /></Field>
    <Field label="Catatan"><textarea rows={3} className="input" value={f.notes || ''} onChange={e => setF({ ...f, notes: e.target.value })} /></Field>
    {err && <p className="text-sm text-rose-600">{err}</p>}<button className="btn-primary w-full" onClick={() => f.title?.trim() ? onSave({ ...f, title: f.title.trim() }) : setErr('Judul wajib diisi')}>Simpan</button></div></Modal>
}
