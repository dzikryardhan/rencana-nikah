import { useEffect, useState } from 'react'
import { Plus, Pencil, ExternalLink, FileText, Upload, Eye } from 'lucide-react'
import { useApp } from '../store'
import { rp, tgl, todayStr, safeUrl, kompresFoto, cx } from '../lib'
import { Page, Stat, Chips, DelBtn, Empty, Modal, Field, MoneyInput } from '../ui'
import type { DocItem } from '../types'

export const DOC_TYPE: Record<DocItem['docType'], string> = { kwitansi: 'Kwitansi', kontrak: 'Kontrak', invoice: 'Invoice', transfer: 'Bukti Transfer', lainnya: 'Lainnya' }
export function FileImg({ id, className, onClick }: { id?: string; className?: string; onClick?: () => void }) {
  const { files } = useApp(); const [src, setSrc] = useState<string | null | undefined>(undefined)
  useEffect(() => { let on = true; if (!id) return setSrc(null); files.get(id).then(d => on && setSrc(d)); return () => { on = false } }, [id]) // eslint-disable-line react-hooks/exhaustive-deps
  if (src === undefined) return <div className={cx('animate-pulse bg-black/5', className)} />
  if (!src) return <div className={cx('grid place-items-center bg-black/5 text-ink/30', className)}><FileText size={22} /></div>
  return <img src={src} alt="Dokumen" className={cx('object-cover', className, onClick && 'cursor-zoom-in')} onClick={onClick} />
}
export const linkName = (d: DocItem, data: ReturnType<typeof useApp>['data']) => d.linkType === 'vendor' ? data.vendors.find(v => v.id === d.linkId)?.name : d.linkType === 'seserahan' ? data.seserahanItems.find(s => s.id === d.linkId)?.name : 'Umum'

export default function Dokumen() {
  const { data, remove, files } = useApp()
  const [tp, setTp] = useState<'all' | DocItem['docType']>('all'); const [lk, setLk] = useState<'all' | DocItem['linkType']>('all')
  const [edit, setEdit] = useState<Partial<DocItem> | null>(null); const [view, setView] = useState<DocItem | null>(null)
  const list = data.documents.filter(d => (tp === 'all' || d.docType === tp) && (lk === 'all' || d.linkType === lk)).sort((a, b) => b.date.localeCompare(a.date))
  const total = data.documents.filter(d => d.docType === 'kwitansi' || d.docType === 'transfer').reduce((a, d) => a + d.amount, 0)
  return (
    <Page title="Dokumen" sub="Simpan kwitansi, kontrak, dan bukti bayar vendor & seserahan." actions={<button className="btn-rose" onClick={() => setEdit({ docType: 'kwitansi', linkType: 'vendor', linkId: data.vendors[0]?.id, amount: 0, date: todayStr(), title: '' })}><Plus size={15} /> Tambah Dokumen</button>}>
      <div className="grid grid-cols-3 gap-3"><Stat label="Dokumen" value={data.documents.length} /><Stat label="Kwitansi & Bukti" value={data.documents.filter(d => d.docType === 'kwitansi' || d.docType === 'transfer').length} /><Stat label="Total Tercatat" value={rp(total)} tone="text-sage-700" /></div>
      <div className="space-y-2"><Chips value={tp} onChange={setTp} options={[{ v: 'all', l: 'Semua Jenis' }, ...(Object.keys(DOC_TYPE) as DocItem['docType'][]).map(k => ({ v: k, l: DOC_TYPE[k] }))]} /><Chips value={lk} onChange={setLk} options={[{ v: 'all', l: 'Semua' }, { v: 'vendor', l: 'Vendor' }, { v: 'seserahan', l: 'Seserahan' }, { v: 'umum', l: 'Umum' }]} /></div>
      {!list.length && <Empty emoji="🧾" text="Belum ada dokumen. Foto kwitansi pertama Anda di sini." />}
      <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-3">{list.map(d => { const u = safeUrl(d.url); return (
        <div key={d.id} className="card !p-3 flex gap-3">
          <button onClick={() => d.fileId ? setView(d) : undefined} className="shrink-0" aria-label="Lihat dokumen"><FileImg id={d.fileId} className="h-24 w-20 rounded-2xl" /></button>
          <div className="min-w-0 flex-1 flex flex-col"><h3 className="font-bold text-sm leading-tight">{d.title}</h3>
            <div className="flex flex-wrap gap-1 mt-1"><span className="badge bg-gold-100 text-yellow-800">{DOC_TYPE[d.docType]}</span><span className="badge bg-sage-50 text-sage-700">{d.linkType === 'umum' ? 'Umum' : `${d.linkType === 'vendor' ? 'Vendor' : 'Seserahan'}: ${linkName(d, data) || 'dihapus'}`}</span></div>
            <div className="text-xs text-ink/55 mt-1 num">{tgl(d.date, { short: true })}{d.amount > 0 && <> • <b>{rp(d.amount)}</b></>}</div>
            <div className="flex items-center gap-1 mt-auto pt-2">{d.fileId && <button className="btn-ghost !py-1 !px-2.5 text-xs" onClick={() => setView(d)}><Eye size={12} /> Lihat</button>}{u && <a href={u} target="_blank" rel="noopener noreferrer" className="btn-ghost !py-1 !px-2.5 text-xs"><ExternalLink size={12} /> Buka</a>}<span className="flex-1" /><button className="btn-icon" onClick={() => setEdit(d)}><Pencil size={14} /></button><DelBtn onConfirm={() => { if (d.fileId) files.del(d.fileId); remove('documents', d.id) }} /></div>
          </div></div>) })}</div>
      {view && <Modal title={view.title} onClose={() => setView(null)} wide><FileImg id={view.fileId} className="w-full max-h-[70vh] rounded-2xl !object-contain" />{view.notes && <p className="text-sm text-ink/60 mt-3">{view.notes}</p>}</Modal>}
      {edit && <DocModal doc={edit} onClose={() => setEdit(null)} />}
    </Page>
  )
}

export function DocModal({ doc, onClose }: { doc: Partial<DocItem>; onClose: () => void }) {
  const { data, upsert, files } = useApp()
  const [f, setF] = useState<Partial<DocItem>>(doc); const [err, setErr] = useState(''); const [busy, setBusy] = useState(false)
  const [pending, setPending] = useState<{ id: string; data: string } | null>(null)
  const pick = async (file?: File) => { if (!file) return; if (!file.type.startsWith('image/')) return setErr('Pilih file gambar (foto/screenshot). Untuk PDF, tempel link Drive di kolom Link.'); try { const d = await kompresFoto(file, 1100, 0.72); const id = f.fileId && !pending ? f.fileId : 'f' + Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4); setPending({ id, data: d }); setErr('') } catch (e: any) { setErr(e.message) } }
  const save = async () => {
    if (!f.title?.trim()) return setErr('Judul wajib diisi')
    if (f.url?.trim() && !safeUrl(f.url)) return setErr('Link harus diawali http:// atau https://')
    if (!pending && !f.fileId && !safeUrl(f.url)) return setErr('Tambahkan foto atau link dokumen')
    setBusy(true); let fileId = f.fileId
    if (pending) { const e = await files.save(pending.id, pending.data); if (e) { setBusy(false); return setErr(e) } fileId = pending.id }
    upsert('documents', { ...f, title: f.title.trim(), fileId, linkId: f.linkType === 'umum' ? undefined : f.linkId } as any); onClose()
  }
  const opts = f.linkType === 'vendor' ? data.vendors.map(v => ({ id: v.id, n: v.name })) : f.linkType === 'seserahan' ? data.seserahanItems.map(s => ({ id: s.id, n: s.name })) : []
  return (
    <Modal title={doc.id ? 'Edit Dokumen' : 'Tambah Dokumen'} onClose={onClose} wide><div className="space-y-3">
      <Field label="Judul"><input className="input" value={f.title || ''} onChange={e => setF({ ...f, title: e.target.value })} placeholder="mis. Kwitansi DP Gedung" autoFocus /></Field>
      <div className="grid grid-cols-2 gap-3"><Field label="Jenis"><select className="input" value={f.docType} onChange={e => setF({ ...f, docType: e.target.value as any })}>{(Object.keys(DOC_TYPE) as DocItem['docType'][]).map(k => <option key={k} value={k}>{DOC_TYPE[k]}</option>)}</select></Field><Field label="Terkait dengan"><select className="input" value={f.linkType} onChange={e => { const t = e.target.value as DocItem['linkType']; setF({ ...f, linkType: t, linkId: t === 'vendor' ? data.vendors[0]?.id : t === 'seserahan' ? data.seserahanItems[0]?.id : undefined }) }}><option value="vendor">Vendor</option><option value="seserahan">Seserahan</option><option value="umum">Umum</option></select></Field></div>
      {f.linkType !== 'umum' && <Field label={f.linkType === 'vendor' ? 'Pilih Vendor' : 'Pilih Item Seserahan'}>{opts.length ? <select className="input" value={f.linkId} onChange={e => setF({ ...f, linkId: e.target.value })}>{opts.map(o => <option key={o.id} value={o.id}>{o.n}</option>)}</select> : <p className="text-sm text-rose-600">Belum ada data — tambahkan dulu, atau pilih “Umum”.</p>}</Field>}
      <div className="grid grid-cols-2 gap-3"><Field label="Nominal"><MoneyInput value={f.amount || 0} onChange={n => setF({ ...f, amount: n })} /></Field><Field label="Tanggal"><input type="date" className="input" value={f.date} onChange={e => setF({ ...f, date: e.target.value })} /></Field></div>
      <div><span className="label">Foto / Screenshot</span><div className="flex items-center gap-3"><label className="btn-primary cursor-pointer"><Upload size={14} /> {pending || f.fileId ? 'Ganti Foto' : 'Pilih Foto'}<input type="file" accept="image/*" hidden onChange={e => pick(e.target.files?.[0])} /></label>{pending ? <img src={pending.data} alt="" className="h-16 rounded-xl" /> : f.fileId ? <FileImg id={f.fileId} className="h-16 w-14 rounded-xl" /> : <span className="text-xs text-ink/50">atau tempel link di bawah</span>}</div></div>
      <Field label="Link dokumen (opsional, mis. PDF di Google Drive)"><input className="input" placeholder="https://…" value={f.url || ''} onChange={e => setF({ ...f, url: e.target.value })} /></Field>
      <Field label="Catatan"><input className="input" value={f.notes || ''} onChange={e => setF({ ...f, notes: e.target.value })} /></Field>
      {err && <p className="text-sm text-rose-600">{err}</p>}<button className="btn-primary w-full" disabled={busy} onClick={save}>{busy ? 'Menyimpan…' : 'Simpan'}</button></div></Modal>
  )
}
