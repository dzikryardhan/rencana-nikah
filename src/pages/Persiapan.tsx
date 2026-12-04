import { useState } from 'react'
import { Plus, Pencil } from 'lucide-react'
import { useApp } from '../store'
import { pct, hitungCountdown, tgl, cx } from '../lib'
import { Page, Progress, Chips, DelBtn, Empty, Modal, Field } from '../ui'
import type { PrepTask, Phase } from '../types'

const PH: [Phase, string][] = [['lamaran', 'Lamaran'], ['h_6_bulan', 'H-6 Bulan'], ['h_3_bulan', 'H-3 Bulan'], ['h_1_bulan', 'H-1 Bulan'], ['h_1_minggu', 'H-1 Minggu'], ['hari_h', 'Hari-H'], ['pasca_nikah', 'Pasca Nikah']]
const KAT = ['Administrasi & KUA', 'Acara Lamaran', 'Vendor & Acara', 'Undangan & Tamu', 'Panitia & Keluarga', 'Rumah Tangga']
const stLbl = { belum: 'Belum', proses: 'Proses', selesai: 'Selesai' }
const stTone = { belum: 'bg-black/5 text-ink/60', proses: 'bg-gold-100 text-yellow-800', selesai: 'bg-sage-100 text-sage-700' }
export default function Persiapan() {
  const { data, upsert, remove } = useApp()
  const [ph, setPh] = useState<'all' | Phase>('all'); const [kt, setKt] = useState('all'); const [st, setSt] = useState<'all' | 'belum' | 'proses' | 'selesai'>('all')
  const [edit, setEdit] = useState<Partial<PrepTask> | null>(null)
  const all = data.prepTasks
  const kats = ['all', ...Array.from(new Set([...KAT, ...all.map(t => t.category)]))]
  const list = all.filter(t => (ph === 'all' || t.phase === ph) && (kt === 'all' || t.category === kt) && (st === 'all' || t.status === st))
  const done = all.filter(t => t.status === 'selesai').length
  const cycle = (t: PrepTask) => upsert('prepTasks', { id: t.id, status: t.status === 'selesai' ? 'belum' : 'selesai' })
  return (
    <Page title="Persiapan Pernikahan" sub="Dari surat RT sampai hari-H, semua tercatat." actions={<button className="btn-rose" onClick={() => setEdit({ title: '', category: KAT[0], phase: ph === 'all' ? 'h_3_bulan' : ph, status: 'belum' })}><Plus size={15} /> Tambah Tugas</button>}>
      <div className="card flex items-center gap-4"><div className="flex-1"><div className="flex justify-between text-sm font-semibold mb-1.5"><span>{done} / {all.length} tugas selesai</span><span className="num">{pct(done, all.length)}%</span></div><Progress value={pct(done, all.length)} h="h-3" /></div></div>
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2">{PH.map(([k, l]) => { const a = all.filter(t => t.phase === k); const d = a.filter(t => t.status === 'selesai').length; return <button key={k} onClick={() => setPh(ph === k ? 'all' : k)} className={cx('card !p-3 text-left transition', ph === k && '!bg-ink !text-white')}><div className="text-[11px] font-semibold opacity-70">{l}</div><div className="font-display text-lg num">{d}/{a.length}</div></button> })}</div>
      <div className="space-y-2"><Chips value={kt} onChange={setKt} options={kats.map(k => ({ v: k, l: k === 'all' ? 'Semua Kategori' : k }))} /><Chips value={st} onChange={setSt} options={[{ v: 'all', l: 'Semua Status' }, { v: 'belum', l: 'Belum' }, { v: 'proses', l: 'Proses' }, { v: 'selesai', l: 'Selesai' }]} /></div>
      {!list.length && <Empty emoji="📝" text="Tidak ada tugas pada filter ini." />}
      <div className="space-y-2">{list.map(t => { const d = hitungCountdown(t.dueDate), late = d !== null && d < 0 && t.status !== 'selesai'; return (
        <div key={t.id} className={cx('card !p-3.5 flex items-center gap-3', late && 'ring-2 ring-rose-200')}>
          <input type="checkbox" aria-label={`Selesai: ${t.title}`} className="h-5 w-5 accent-sage-600 shrink-0" checked={t.status === 'selesai'} onChange={() => cycle(t)} />
          <div className="flex-1 min-w-0"><div className={cx('font-semibold text-sm', t.status === 'selesai' && 'line-through text-ink/40')}>{t.title}</div><div className="flex flex-wrap gap-1 mt-1"><span className="badge bg-sage-50 text-sage-700">{t.category}</span><span className="badge bg-rose-50 text-rose-700">{PH.find(p => p[0] === t.phase)?.[1]}</span>{t.dueDate && <span className={cx('badge', late ? 'bg-rose-100 text-rose-700' : 'bg-black/5')}>{late ? 'Lewat • ' : ''}{tgl(t.dueDate, { short: true })}</span>}{t.pic && <span className="badge bg-black/5">👤 {t.pic}</span>}</div>{t.notes && <p className="text-xs text-ink/50 mt-1">{t.notes}</p>}</div>
          <button onClick={() => upsert('prepTasks', { id: t.id, status: t.status === 'belum' ? 'proses' : t.status === 'proses' ? 'selesai' : 'belum' })} className={cx('badge !py-1 hidden sm:inline-flex', stTone[t.status])}>{stLbl[t.status]}</button>
          <button className="btn-icon" onClick={() => setEdit(t)}><Pencil size={14} /></button><DelBtn onConfirm={() => remove('prepTasks', t.id)} />
        </div>) })}</div>
      {edit && <Modal title={edit.id ? 'Edit Tugas' : 'Tambah Tugas'} onClose={() => setEdit(null)}><Form item={edit} onSave={i => { upsert('prepTasks', i as any); setEdit(null) }} /></Modal>}
    </Page>
  )
}
function Form({ item, onSave }: { item: Partial<PrepTask>; onSave: (t: Partial<PrepTask>) => void }) {
  const [f, setF] = useState(item); const [err, setErr] = useState('')
  return <div className="space-y-3">
    <Field label="Judul"><input className="input" value={f.title} onChange={e => setF({ ...f, title: e.target.value })} autoFocus /></Field>
    <div className="grid grid-cols-2 gap-3"><Field label="Kategori"><input className="input" list="kat-prep" value={f.category} onChange={e => setF({ ...f, category: e.target.value })} /><datalist id="kat-prep">{KAT.map(k => <option key={k} value={k} />)}</datalist></Field><Field label="Tahap"><select className="input" value={f.phase} onChange={e => setF({ ...f, phase: e.target.value as Phase })}>{PH.map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select></Field></div>
    <div className="grid grid-cols-3 gap-3"><Field label="Deadline"><input type="date" className="input" value={f.dueDate || ''} onChange={e => setF({ ...f, dueDate: e.target.value })} /></Field><Field label="PIC"><input className="input" value={f.pic || ''} onChange={e => setF({ ...f, pic: e.target.value })} /></Field><Field label="Status"><select className="input" value={f.status} onChange={e => setF({ ...f, status: e.target.value as any })}><option value="belum">Belum</option><option value="proses">Proses</option><option value="selesai">Selesai</option></select></Field></div>
    <Field label="Catatan"><textarea rows={2} className="input" value={f.notes || ''} onChange={e => setF({ ...f, notes: e.target.value })} /></Field>
    {err && <p className="text-sm text-rose-600">{err}</p>}<button className="btn-primary w-full" onClick={() => f.title?.trim() ? onSave(f) : setErr('Judul wajib diisi')}>Simpan</button></div>
}
