import { useState } from 'react'
import { Plus, Pencil, SkipForward, Undo2, Shuffle, ChevronLeft, ChevronRight, Check } from 'lucide-react'
import { useApp } from '../store'
import { cx, tgl, todayStr } from '../lib'
import { bothAnswered, isAgreed, setuju } from '../deeptalk'
import { Page, Stat, Chips, DelBtn, Empty, Modal, Field } from '../ui'
import type { DeepTopic, Decision, Who } from '../types'

const ME = 'ourfuture_me'
const readMe = (): Who | null => { try { const v = localStorage.getItem(ME); return v === 'p1' || v === 'p2' ? v : null } catch { return null } }
type Tab = 'terpisah' | 'kartu' | 'daftar' | 'keputusan'
type Name = (w: Who) => string
interface Ctx { me: Who | null; name: Name }

export default function DeepTalk() {
  const { data } = useApp()
  const [me, setMe] = useState<Who | null>(readMe)
  const [tab, setTab] = useState<Tab>('terpisah'); const [cat, setCat] = useState('all'); const [add, setAdd] = useState(false)
  const name: Name = w => (w === 'p1' ? data.profile.partner1Name : data.profile.partner2Name)
  const pilih = (w: Who) => { setMe(w); try { localStorage.setItem(ME, w) } catch { /* abaikan */ } }
  const aktif = data.deepTalk.filter(t => !t.skip), lewat = data.deepTalk.filter(t => t.skip)
  const list = aktif.filter(t => cat === 'all' || t.cat === cat)
  const cats = Array.from(new Set(data.deepTalk.map(t => t.cat)))
  return (
    <Page title="Deep Talk" sub="Bahas hal-hal penting sebelum menikah, berdua. Lewati yang tidak perlu, tambahkan yang menurut kalian penting." actions={tab !== 'keputusan' && <button className="btn-rose" onClick={() => setAdd(true)}><Plus size={15} /> Topik</button>}>
      <div className="card !p-3 space-y-1.5">
        <div className="flex flex-wrap items-center gap-2"><span className="text-sm font-semibold">Saya adalah:</span><Chips value={me ?? ''} onChange={v => v && pilih(v)} options={[{ v: 'p1', l: name('p1') }, { v: 'p2', l: name('p2') }]} /></div>
        {!me && <p className="text-xs text-rose-600">Pilih dulu agar jawaban dan persetujuan tercatat atas nama Anda. Pilihan ini hanya tersimpan di HP ini.</p>}
      </div>
      <div className="grid grid-cols-3 gap-3"><Stat label="Dibahas" value={`${aktif.filter(t => t.done).length}/${aktif.length}`} /><Stat label="Dijawab berdua" value={aktif.filter(bothAnswered).length} /><Stat label="Disepakati" value={data.decisions.filter(isAgreed).length} /></div>
      <Chips value={tab} onChange={setTab} options={[{ v: 'terpisah', l: '✍️ Jawab Terpisah' }, { v: 'kartu', l: '🃏 Kartu Bergiliran' }, { v: 'daftar', l: '📋 Daftar Topik' }, { v: 'keputusan', l: '🤝 Keputusan Bersama' }]} />
      {tab !== 'keputusan' && <Chips value={cat} onChange={setCat} options={[{ v: 'all', l: 'Semua topik' }, ...cats.map(c => ({ v: c, l: c }))]} />}
      {tab === 'terpisah' && <p className="text-xs text-ink/55 -mt-2">Jawab di HP masing-masing. Jawaban pasangan baru tampil setelah kalian berdua menjawab.</p>}
      {tab === 'terpisah' && (list.length ? list.map(t => <Terpisah key={`${t.id}-${me}`} t={t} me={me} name={name} />) : <Empty emoji="💬" text="Tidak ada topik di kategori ini." />)}
      {tab === 'kartu' && <Bergiliran list={list} name={name} />}
      {tab === 'daftar' && <Daftar list={list} name={name} />}
      {tab === 'keputusan' && <Keputusan me={me} name={name} />}
      {tab !== 'keputusan' && lewat.length > 0 && <Dilewati list={lewat} />}
      {add && <TopikModal cats={cats} me={me} onClose={() => setAdd(false)} />}
    </Page>
  )
}

function Label({ t, name }: { t: DeepTopic; name: Name }) {
  return <div className="flex flex-wrap items-center gap-1.5"><span className="badge bg-sage-50 text-sage-700">{t.cat}</span>{t.custom && <span className="badge bg-gold-100 text-yellow-800">Tambahan{t.by ? ` • ${name(t.by)}` : ''}</span>}{t.done && <span className="badge bg-sage-100 text-sage-700">Sudah dibahas ✓</span>}</div>
}
function Aksi({ t, children }: { t: DeepTopic; children?: React.ReactNode }) {
  const { upsert, remove } = useApp()
  return <div className="flex items-center shrink-0">{children}<button className="btn-icon" title="Lewati topik ini" aria-label="Lewati topik ini" onClick={() => upsert('deepTalk', { id: t.id, skip: true })}><SkipForward size={15} /></button><DelBtn onConfirm={() => remove('deepTalk', t.id)} /></div>
}

function Terpisah({ t, me, name }: { t: DeepTopic } & Ctx) {
  const { upsert } = useApp()
  const mine = me === 'p1' ? t.a1 : me === 'p2' ? t.a2 : undefined
  const other: Who = me === 'p1' ? 'p2' : 'p1'
  const theirs = other === 'p1' ? t.a1 : t.a2
  const [draft, setDraft] = useState(mine || ''); const [edit, setEdit] = useState(false)
  const save = () => { if (!me) return; upsert('deepTalk', { id: t.id, ...(me === 'p1' ? { a1: draft.trim() } : { a2: draft.trim() }) }); setEdit(false) }
  const menulis = !!me && (!mine?.trim() || edit)
  return (
    <div className={cx('card !p-4 space-y-3', t.done && 'opacity-75')}>
      <div className="flex items-start justify-between gap-2"><div className="space-y-1.5"><Label t={t} name={name} /><p className="font-semibold">{t.q}</p></div><Aksi t={t} /></div>
      {!me ? <p className="text-sm text-ink/50">Pilih "Saya adalah" di atas untuk menjawab.</p>
        : menulis ? <>
          <textarea className="input" rows={3} value={draft} onChange={e => setDraft(e.target.value)} placeholder="Tulis jawabanmu dengan jujur…" />
          <div className="flex flex-wrap items-center gap-2"><button className="btn-primary !py-1.5" disabled={!draft.trim()} onClick={save}>Simpan jawaban</button>{edit && <button className="btn-ghost !py-1.5" onClick={() => { setDraft(mine || ''); setEdit(false) }}>Batal</button>}<span className="text-xs text-ink/50">{theirs?.trim() ? `${name(other)} sudah menjawab ✓` : `${name(other)} belum menjawab`}</span></div>
        </> : <>
          <div className={cx('grid gap-2', bothAnswered(t) && 'sm:grid-cols-2')}>
            {(['p1', 'p2'] as Who[]).filter(w => bothAnswered(t) || w === me).map(w => <div key={w} className="rounded-2xl bg-white border border-black/5 p-3"><div className="text-[11px] font-semibold uppercase tracking-wide text-ink/50">{name(w)}</div><p className="text-sm whitespace-pre-wrap mt-1">{w === 'p1' ? t.a1 : t.a2}</p></div>)}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {!bothAnswered(t) && <span className="text-xs text-ink/50">Menunggu {name(other)} menjawab…</span>}
            {bothAnswered(t) && <button className={t.done ? 'btn-ghost !py-1.5' : 'btn-primary !py-1.5'} onClick={() => upsert('deepTalk', { id: t.id, done: !t.done })}><Check size={14} /> {t.done ? 'Batalkan "sudah dibahas"' : 'Sudah dibahas'}</button>}
            <button className="btn-ghost !py-1.5" onClick={() => { setDraft(mine || ''); setEdit(true) }}><Pencil size={14} /> Ubah jawabanku</button>
          </div>
        </>}
    </div>
  )
}

function Bergiliran({ list, name }: { list: DeepTopic[]; name: Name }) {
  const [i, setI] = useState(0)
  const pending = list.filter(t => !t.done)
  if (!pending.length) return <Empty emoji="🎉" text="Semua topik di sini sudah dibahas. Cek Daftar Topik, ganti kategori, atau tambahkan topik baru." />
  const k = Math.min(i, pending.length - 1), t = pending[k]
  return (
    <div className="space-y-3">
      <p className="text-xs text-ink/55 text-center num">Kartu {k + 1} dari {pending.length} • bahas sambil ngobrol langsung atau VC WhatsApp</p>
      <Lembar key={t.id} t={t} name={name} />
      <div className="flex flex-wrap justify-center gap-2">
        <button className="btn-ghost" onClick={() => setI((k - 1 + pending.length) % pending.length)}><ChevronLeft size={15} /> Sebelumnya</button>
        <button className="btn-ghost" onClick={() => setI(Math.floor(Math.random() * pending.length))}><Shuffle size={15} /> Acak</button>
        <button className="btn-ghost" onClick={() => setI((k + 1) % pending.length)}>Berikutnya <ChevronRight size={15} /></button>
      </div>
    </div>
  )
}
function Lembar({ t, name }: { t: DeepTopic; name: Name }) {
  const { upsert, remove } = useApp(); const [note, setNote] = useState(t.note || '')
  return (
    <div className="card !p-6 sm:!p-8 text-center space-y-4 bg-gradient-to-br from-white to-rose-50">
      <div className="flex justify-center"><Label t={t} name={name} /></div>
      <p className="h-display text-2xl sm:text-3xl leading-snug">{t.q}</p>
      <textarea className="input text-left" rows={2} value={note} onChange={e => setNote(e.target.value)} placeholder="Catatan hasil obrolan (opsional)" />
      <div className="flex flex-wrap justify-center items-center gap-2">
        <button className="btn-primary" onClick={() => upsert('deepTalk', { id: t.id, done: true, note: note.trim() })}><Check size={15} /> Sudah dibahas</button>
        <button className="btn-ghost" onClick={() => upsert('deepTalk', { id: t.id, skip: true })}><SkipForward size={15} /> Lewati</button>
        <DelBtn onConfirm={() => remove('deepTalk', t.id)} />
      </div>
    </div>
  )
}

function Daftar({ list, name }: { list: DeepTopic[]; name: Name }) {
  const cs = Array.from(new Set(list.map(t => t.cat)))
  if (!cs.length) return <Empty emoji="💬" text="Belum ada topik di sini." />
  return <>{cs.map(c => { const l = list.filter(t => t.cat === c); return (
    <section key={c} className="card !p-4 space-y-1">
      <h2 className="h-display text-lg flex items-center justify-between">{c}<span className="text-xs font-sans text-ink/50 num">{l.filter(t => t.done).length}/{l.length}</span></h2>
      {l.map(t => <Baris key={t.id} t={t} name={name} />)}
    </section>) })}</>
}
function Baris({ t, name }: { t: DeepTopic; name: Name }) {
  const { upsert } = useApp(); const [open, setOpen] = useState(false)
  return (
    <div className="rounded-2xl hover:bg-black/[.03] px-2 py-1.5">
      <div className="flex items-start gap-3">
        <input type="checkbox" className="mt-1 h-5 w-5 accent-sage-600 shrink-0" checked={!!t.done} onChange={() => upsert('deepTalk', { id: t.id, done: !t.done })} aria-label="Sudah dibahas" />
        <div className="flex-1 min-w-0"><p className={cx('text-sm', t.done && 'line-through text-ink/50')}>{t.q}</p>{t.custom && <span className="badge bg-gold-100 text-yellow-800 mt-1">Tambahan{t.by ? ` • ${name(t.by)}` : ''}</span>}{t.note && !open && <p className="text-xs text-ink/55 mt-1 whitespace-pre-wrap">📝 {t.note}</p>}</div>
        <Aksi t={t}><button className="btn-icon" title="Catatan" aria-label="Catatan" onClick={() => setOpen(o => !o)}><Pencil size={15} /></button></Aksi>
      </div>
      {open && <textarea className="input mt-2" rows={2} defaultValue={t.note || ''} placeholder="Catatan hasil obrolan…" autoFocus onBlur={e => { const v = e.target.value.trim(); if (v !== (t.note || '')) upsert('deepTalk', { id: t.id, note: v }) }} />}
    </div>
  )
}

function Dilewati({ list }: { list: DeepTopic[] }) {
  const { upsert, remove } = useApp(); const [open, setOpen] = useState(false)
  return (
    <section className="card !p-4">
      <button className="text-sm font-semibold" onClick={() => setOpen(o => !o)}>Dilewati ({list.length}) {open ? '▲' : '▼'}</button>
      {open && <div className="mt-2 space-y-1">{list.map(t => <div key={t.id} className="flex items-center gap-2 text-sm"><span className="flex-1 text-ink/60">{t.q}</span><button className="btn-icon" title="Pulihkan" aria-label="Pulihkan" onClick={() => upsert('deepTalk', { id: t.id, skip: false })}><Undo2 size={15} /></button><DelBtn onConfirm={() => remove('deepTalk', t.id)} /></div>)}</div>}
    </section>
  )
}

function Keputusan({ me, name }: Ctx) {
  const { data, upsert, remove } = useApp()
  const [f, setF] = useState<Partial<Decision> | null>(null)
  const list = [...data.decisions].sort((a, b) => Number(isAgreed(a)) - Number(isAgreed(b)) || b.createdAt.localeCompare(a.createdAt))
  return (
    <div className="space-y-3">
      <div className="flex items-start justify-between gap-3"><p className="text-sm text-ink/60">Opsional. Tulis kesepakatan kalian; siapa saja boleh mengubah. Statusnya menjadi <b>Disepakati</b> setelah keduanya menekan Setuju.</p><button className="btn-primary shrink-0" onClick={() => setF({ title: '', detail: '' })}><Plus size={15} /> Keputusan</button></div>
      {!list.length && <Empty emoji="🤝" text="Belum ada keputusan bersama." />}
      {list.map(d => { const ok = isAgreed(d), sudah = !!me && d.agreedBy.includes(me); return (
        <div key={d.id} className={cx('card !p-4 space-y-2', ok && 'ring-2 ring-sage-400')}>
          <div className="flex items-start justify-between gap-2"><div className="min-w-0"><span className={cx('badge', ok ? 'bg-sage-100 text-sage-700' : 'bg-gold-100 text-yellow-800')}>{ok ? `Disepakati ✓ ${tgl(d.agreedAt, { short: true })}` : d.agreedBy.length ? `Menunggu persetujuan ${name(d.agreedBy[0] === 'p1' ? 'p2' : 'p1')}` : 'Belum ada yang setuju'}</span><p className="font-semibold mt-1.5">{d.title}</p>{d.detail && <p className="text-sm text-ink/70 whitespace-pre-wrap mt-1">{d.detail}</p>}</div><div className="flex shrink-0"><button className="btn-icon" aria-label="Edit" onClick={() => setF(d)}><Pencil size={15} /></button><DelBtn onConfirm={() => remove('decisions', d.id)} /></div></div>
          {!ok && (sudah ? <p className="text-xs text-sage-700 font-semibold">Anda sudah setuju ✓</p> : <button className="btn-primary !py-1.5" disabled={!me} onClick={() => me && upsert('decisions', setuju(d, me, todayStr()))}><Check size={14} /> Setuju</button>)}
          {!me && !ok && <p className="text-xs text-rose-600">Pilih "Saya adalah" di atas untuk menyetujui.</p>}
        </div>) })}
      {f && <KeputusanModal item={f} onClose={() => setF(null)} />}
    </div>
  )
}
function KeputusanModal({ item, onClose }: { item: Partial<Decision>; onClose: () => void }) {
  const { upsert } = useApp(); const [f, setF] = useState(item); const [err, setErr] = useState('')
  const save = () => {
    const title = f.title?.trim(), detail = f.detail?.trim() || ''
    if (!title) return setErr('Tulis keputusannya dulu')
    if (item.id && title === item.title && detail === (item.detail || '')) return onClose()
    upsert('decisions', { ...item, title, detail, agreedBy: [], agreedAt: undefined }); onClose()
  }
  return <Modal title={item.id ? 'Edit Keputusan' : 'Keputusan Bersama Baru'} onClose={onClose}><div className="space-y-3">
    <Field label="Keputusan"><input className="input" value={f.title} onChange={e => setF({ ...f, title: e.target.value })} placeholder="mis. Tinggal di kontrakan dekat kantor dulu" autoFocus /></Field>
    <Field label="Rincian (opsional)"><textarea className="input" rows={4} value={f.detail || ''} onChange={e => setF({ ...f, detail: e.target.value })} /></Field>
    {!!item.agreedBy?.length && <p className="text-xs text-rose-600">Mengubah isi keputusan akan mengosongkan persetujuan, supaya kalian setuju lagi pada isi yang baru.</p>}
    {err && <p className="text-sm text-rose-600">{err}</p>}<button className="btn-primary w-full" onClick={save}>Simpan</button></div></Modal>
}

function TopikModal({ cats, me, onClose }: { cats: string[]; me: Who | null; onClose: () => void }) {
  const { upsert } = useApp(); const [cat, setCat] = useState('Tambahan'); const [q, setQ] = useState(''); const [err, setErr] = useState('')
  const save = () => { if (!q.trim()) return setErr('Tulis topiknya dulu'); upsert('deepTalk', { cat: cat.trim() || 'Tambahan', q: q.trim(), custom: true, by: me || undefined }); onClose() }
  return <Modal title="Tambah Topik Pembahasan" onClose={onClose}><div className="space-y-3">
    <Field label="Pertanyaan / topik"><textarea className="input" rows={3} value={q} onChange={e => setQ(e.target.value)} placeholder="mis. Bagaimana kita membagi tugas saat Ramadan?" autoFocus /></Field>
    <Field label="Kategori"><input className="input" list="kat-deep" value={cat} onChange={e => setCat(e.target.value)} /><datalist id="kat-deep">{cats.map(c => <option key={c} value={c} />)}</datalist></Field>
    {err && <p className="text-sm text-rose-600">{err}</p>}<button className="btn-primary w-full" onClick={save}>Simpan</button></div></Modal>
}
