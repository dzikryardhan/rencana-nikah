import { useState } from 'react'
import { Plus, Pencil, Play, ExternalLink, Search, MessageCircleHeart } from 'lucide-react'
import { useApp } from '../store'
import { pct, safeUrl, ytId, tgl, todayStr, cx } from '../lib'
import { Page, Progress, Chips, DelBtn, Empty, Modal, Field, Ring } from '../ui'
import type { PremaritalLesson } from '../types'

const TOPIK = ['Fiqih & Adab Pernikahan', 'Komunikasi & Konflik', 'Keuangan Rumah Tangga', 'Peran Suami & Istri', 'Parenting & Kesehatan', 'Lainnya']
export default function PraNikah() {
  const { data, upsert, remove } = useApp()
  const p1 = data.profile.partner1Name, p2 = data.profile.partner2Name
  const [jenis, setJenis] = useState<'all' | 'youtube' | 'materi'>('all'); const [stat, setStat] = useState<'all' | 'p1' | 'p2' | 'both'>('all'); const [topik, setTopik] = useState('all'); const [q, setQ] = useState('')
  const [edit, setEdit] = useState<Partial<PremaritalLesson> | null>(() => location.hash.includes('?baru') ? { title: '', topic: TOPIK[0], sourceType: 'youtube' } : null)
  const [play, setPlay] = useState<string | null>(null)
  const all = data.premaritalLessons
  const c1 = all.filter(l => l.checkedByPartner1).length, c2 = all.filter(l => l.checkedByPartner2).length, both = all.filter(l => l.checkedByPartner1 && l.checkedByPartner2).length
  const topics = ['all', ...Array.from(new Set([...TOPIK, ...all.map(l => l.topic)]))]
  const list = all.filter(l => (jenis === 'all' || l.sourceType === jenis) && (topik === 'all' || l.topic === topik) && (stat === 'all' || (stat === 'p1' && !l.checkedByPartner1) || (stat === 'p2' && !l.checkedByPartner2) || (stat === 'both' && l.checkedByPartner1 && l.checkedByPartner2)) && (!q || (l.title + l.topic + (l.speakerOrAuthor || '')).toLowerCase().includes(q.toLowerCase())))
  const check = (l: PremaritalLesson, who: 1 | 2) => { const k = who === 1 ? 'checkedByPartner1' : 'checkedByPartner2', at = who === 1 ? 'partner1CheckedAt' : 'partner2CheckedAt'; upsert('premaritalLessons', { id: l.id, [k]: !l[k], [at]: !l[k] ? todayStr() : '' } as any) }
  return (
    <Page title="Ilmu Pra-Nikah" sub="Belajar bareng sebelum hari-H — tiap orang punya checklist sendiri." actions={<button className="btn-rose" onClick={() => setEdit({ title: '', topic: TOPIK[0], sourceType: 'youtube' })}><Plus size={15} /> Tambah Materi</button>}>
      <div className="grid sm:grid-cols-3 gap-3">
        <div className="card !p-4 flex items-center gap-3"><Ring value={pct(c1, all.length)} size={58} /><div><div className="text-xs font-semibold text-ink/50">♂ {p1}</div><div className="h-display text-xl num">{c1}/{all.length} materi</div></div></div>
        <div className="card !p-4 flex items-center gap-3"><Ring value={pct(c2, all.length)} size={58} /><div><div className="text-xs font-semibold text-ink/50">♀ {p2}</div><div className="h-display text-xl num">{c2}/{all.length} materi</div></div></div>
        <div className="card !p-4 bg-gradient-to-br from-sage-50 to-rose-50"><div className="text-xs font-semibold text-ink/50">💞 Selesai keduanya</div><div className="h-display text-3xl num">{both}</div><div className="text-xs text-ink/50">siap didiskusikan bareng</div></div>
      </div>
      <div className="relative"><Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-ink/40" /><input className="input !pl-10" placeholder="Cari judul, topik, atau pemateri…" value={q} onChange={e => setQ(e.target.value)} /></div>
      <div className="space-y-2"><Chips value={jenis} onChange={setJenis} options={[{ v: 'all', l: 'Semua Jenis' }, { v: 'youtube', l: '▶ Tontonan YouTube' }, { v: 'materi', l: '📖 Materi / Bacaan' }]} /><Chips value={stat} onChange={setStat} options={[{ v: 'all', l: 'Semua Status' }, { v: 'p1', l: `Belum ${p1}` }, { v: 'p2', l: `Belum ${p2}` }, { v: 'both', l: 'Selesai Keduanya' }]} /><Chips value={topik} onChange={setTopik} options={topics.map(t => ({ v: t, l: t === 'all' ? 'Semua Topik' : t }))} /></div>
      {!list.length && <Empty emoji="📚" text="Belum ada materi yang cocok." />}
      <div className="grid md:grid-cols-2 gap-4">{list.map(l => { const yt = safeUrl(l.youtubeUrl), id = ytId(l.youtubeUrl), ref = safeUrl(l.referenceUrl); return (
        <div key={l.id} className={cx('card flex flex-col', l.checkedByPartner1 && l.checkedByPartner2 && 'ring-2 ring-sage-200')}>
          <div className="flex gap-3">
            {l.sourceType === 'youtube' && id ? <button onClick={() => setPlay(id)} className="relative h-20 w-32 shrink-0 rounded-2xl overflow-hidden group"><img src={`https://i.ytimg.com/vi/${id}/mqdefault.jpg`} alt="" className="h-full w-full object-cover" loading="lazy" /><span className="absolute inset-0 grid place-items-center bg-black/30 group-hover:bg-black/10 transition"><Play className="text-white" fill="white" size={26} /></span></button> : <div className="h-20 w-20 shrink-0 rounded-2xl bg-gradient-to-br from-gold-100 to-rose-100 grid place-items-center text-3xl">{l.sourceType === 'youtube' ? '▶️' : '📖'}</div>}
            <div className="min-w-0 flex-1"><h3 className="font-bold leading-tight">{l.title}</h3><div className="flex flex-wrap gap-1 mt-1"><span className="badge bg-sage-50 text-sage-700">{l.topic}</span><span className="badge bg-black/5">{l.sourceType === 'youtube' ? 'YouTube' : 'Materi'}</span></div>{l.speakerOrAuthor && <p className="text-xs text-ink/50 mt-1">🎙 {l.speakerOrAuthor}</p>}</div>
          </div>
          {l.materialSummary && <p className="text-sm text-ink/70 mt-3 whitespace-pre-line">{l.materialSummary}</p>}
          <div className="grid grid-cols-2 gap-2 mt-3">{([1, 2] as const).map(w => { const on = w === 1 ? l.checkedByPartner1 : l.checkedByPartner2, at = w === 1 ? l.partner1CheckedAt : l.partner2CheckedAt; return (
            <label key={w} className={cx('flex items-start gap-2 rounded-2xl border p-2.5 cursor-pointer transition', on ? 'bg-sage-50 border-sage-200' : 'bg-white border-black/10 hover:border-sage-400')}><input type="checkbox" className="mt-0.5 h-4 w-4 accent-sage-600" checked={on} onChange={() => check(l, w)} /><span className="text-xs leading-tight"><b>Sudah dipelajari {w === 1 ? p1 : p2}</b>{on && at && <span className="block text-ink/50">{tgl(at, { short: true })}</span>}</span></label>) })}</div>
          <div className="mt-3"><label className="label inline-flex items-center gap-1"><MessageCircleHeart size={12} /> Catatan diskusi berdua</label><textarea rows={2} className="input !text-xs" placeholder="Poin penting / kesepakatan…" defaultValue={l.coupleNotes} onBlur={e => e.target.value !== (l.coupleNotes || '') && upsert('premaritalLessons', { id: l.id, coupleNotes: e.target.value })} /></div>
          <div className="flex items-center gap-2 pt-3 mt-auto">{yt && <a href={yt} target="_blank" rel="noopener noreferrer" className="btn-primary !py-1.5 !px-3 text-xs"><Play size={12} /> Tonton di YouTube</a>}{ref && <a href={ref} target="_blank" rel="noopener noreferrer" className="btn-ghost !py-1.5 !px-3 text-xs"><ExternalLink size={12} /> Referensi</a>}<span className="flex-1" /><button className="btn-icon" onClick={() => setEdit(l)}><Pencil size={14} /></button><DelBtn onConfirm={() => remove('premaritalLessons', l.id)} /></div>
        </div>) })}</div>
      {play && <Modal title="Pratinjau Video" onClose={() => setPlay(null)} wide><div className="aspect-video rounded-2xl overflow-hidden bg-black"><iframe className="h-full w-full" src={`https://www.youtube-nocookie.com/embed/${play}`} title="YouTube" allow="accelerometer; encrypted-media; picture-in-picture" allowFullScreen /></div></Modal>}
      {edit && <Form item={edit} onClose={() => setEdit(null)} onSave={i => { upsert('premaritalLessons', i as any); setEdit(null) }} />}
    </Page>
  )
}
function Form({ item, onClose, onSave }: { item: Partial<PremaritalLesson>; onClose: () => void; onSave: (l: Partial<PremaritalLesson>) => void }) {
  const [f, setF] = useState<Partial<PremaritalLesson>>({ checkedByPartner1: false, checkedByPartner2: false, ...item }); const [err, setErr] = useState('')
  const go = () => { if (!f.title?.trim()) return setErr('Judul wajib diisi'); if (f.sourceType === 'youtube' && f.youtubeUrl?.trim() && !ytId(f.youtubeUrl)) return setErr('URL YouTube tidak dikenali'); if (f.referenceUrl?.trim() && !safeUrl(f.referenceUrl)) return setErr('Link harus diawali http:// atau https://'); onSave(f) }
  return <Modal title={item.id ? 'Edit Materi' : 'Tambah Materi'} onClose={onClose} wide><div className="space-y-3">
    <Field label="Judul Materi / Video"><input className="input" value={f.title} onChange={e => setF({ ...f, title: e.target.value })} autoFocus /></Field>
    <div className="grid grid-cols-2 gap-3"><Field label="Topik"><input className="input" list="tp" value={f.topic} onChange={e => setF({ ...f, topic: e.target.value })} /><datalist id="tp">{TOPIK.map(t => <option key={t} value={t} />)}</datalist></Field><Field label="Jenis Sumber"><select className="input" value={f.sourceType} onChange={e => setF({ ...f, sourceType: e.target.value as any })}><option value="youtube">Tontonan YouTube</option><option value="materi">Materi / Bacaan / Kajian</option></select></Field></div>
    {f.sourceType === 'youtube' ? <Field label="URL YouTube"><input className="input" placeholder="https://www.youtube.com/watch?v=…" value={f.youtubeUrl || ''} onChange={e => setF({ ...f, youtubeUrl: e.target.value })} /></Field> : <Field label="Link Referensi (opsional)"><input className="input" placeholder="https://…" value={f.referenceUrl || ''} onChange={e => setF({ ...f, referenceUrl: e.target.value })} /></Field>}
    <Field label="Pemateri / Penulis / Channel"><input className="input" value={f.speakerOrAuthor || ''} onChange={e => setF({ ...f, speakerOrAuthor: e.target.value })} /></Field>
    <Field label="Ringkasan / Poin Materi"><textarea rows={3} className="input" value={f.materialSummary || ''} onChange={e => setF({ ...f, materialSummary: e.target.value })} /></Field>
    {err && <p className="text-sm text-rose-600">{err}</p>}<button className="btn-primary w-full" onClick={go}>Simpan</button></div></Modal>
}
