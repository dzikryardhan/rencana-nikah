import { useState } from 'react'
import { Plus, Pencil, ExternalLink, Link2, ChevronRight, Receipt, CheckCircle2, Circle } from 'lucide-react'
import { useApp } from '../store'
import { rp, pct, safeUrl, cx, todayStr } from '../lib'
import { DocModal } from './Dokumen'
import { Page, Stat, Progress, Chips, DelBtn, Empty, Modal, Field, MoneyInput } from '../ui'
import type { SeserahanItem } from '../types'

const ST = ['belum_dibeli', 'sudah_dibeli', 'sudah_dihias', 'siap_bawa'] as const
const stLbl: Record<string, string> = { belum_dibeli: 'Belum Dibeli', sudah_dibeli: 'Sudah Dibeli', sudah_dihias: 'Sudah Dihias', siap_bawa: 'Siap Bawa' }
const stTone: Record<string, string> = { belum_dibeli: 'bg-black/5 text-ink/70', sudah_dibeli: 'bg-gold-100 text-yellow-800', sudah_dihias: 'bg-rose-100 text-rose-700', siap_bawa: 'bg-sage-100 text-sage-700' }
const KAT = ['Ibadah', 'Fashion', 'Kecantikan', 'Perhiasan/Mahar', 'Makanan', 'Lainnya']
export default function Seserahan() {
  const { data, upsert, remove } = useApp()
  const [dir, setDir] = useState<'all' | 'pria_ke_wanita' | 'wanita_ke_pria'>('all')
  const [st, setSt] = useState<'all' | typeof ST[number]>('all')
  const [edit, setEdit] = useState<Partial<SeserahanItem> | null>(() => location.hash.includes('?baru') ? { name: '', category: 'Fashion', direction: 'pria_ke_wanita', estimatedPrice: 0, actualPrice: 0, status: 'belum_dibeli', purchaseLink: '' } : null)
  const all = data.seserahanItems
  const [doc, setDoc] = useState<SeserahanItem | null>(null)
  const bought = all.filter(s => s.status !== 'belum_dibeli').length
  const spent = all.reduce((a, s) => a + s.actualPrice, 0), est = all.reduce((a, s) => a + s.estimatedPrice, 0)
  const toggleBuy = (s: SeserahanItem) => upsert('seserahanItems', { id: s.id, status: s.status === 'belum_dibeli' ? 'sudah_dibeli' : 'belum_dibeli', ...(s.status === 'belum_dibeli' && !s.actualPrice ? { actualPrice: s.estimatedPrice } : {}) })
  const list = all.filter(s => (dir === 'all' || s.direction === dir) && (st === 'all' || s.status === st))
  const ready = all.filter(s => s.status === 'siap_bawa').length
  const p1 = data.profile.partner1Name, p2 = data.profile.partner2Name
  const cycle = (s: SeserahanItem) => upsert('seserahanItems', { id: s.id, status: ST[(ST.indexOf(s.status) + 1) % 4] })
  return (
    <Page title="Seserahan & Hantaran" sub="Pantau tiap barang dari belanja sampai siap dibawa." actions={<button className="btn-rose" onClick={() => setEdit({ name: '', category: 'Fashion', direction: dir === 'wanita_ke_pria' ? 'wanita_ke_pria' : 'pria_ke_wanita', estimatedPrice: 0, actualPrice: 0, status: 'belum_dibeli', purchaseLink: '' })}><Plus size={15} /> Tambah Item</button>}>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3"><Stat label="Sudah Dibeli" value={`${bought}/${all.length}`} sub={`${all.length - bought} belum dibeli • ${ready} siap bawa`} /><Stat label="Kesiapan" value={`${pct(ready, all.length)}%`} /><Stat label="Estimasi Biaya" value={rp(all.reduce((a, s) => a + s.estimatedPrice, 0))} /><Stat label="Realisasi Belanja" value={rp(all.reduce((a, s) => a + s.actualPrice, 0))} tone="text-sage-700" /></div>
      <div className="card !p-4 space-y-3"><div><div className="flex justify-between text-xs font-semibold mb-1"><span>Progres pembelian</span><span className="num">{bought}/{all.length} • {pct(bought, all.length)}%</span></div><Progress value={pct(bought, all.length)} tone="sage" h="h-3" /></div><div><div className="flex justify-between text-xs font-semibold mb-1"><span>Dana terpakai</span><span className="num">{rp(spent)} / {rp(est)} {spent > est && est > 0 ? '• over budget' : ''}</span></div><Progress value={pct(spent, est)} tone={spent > est && est > 0 ? 'red' : 'rose'} h="h-3" /></div><div><div className="flex justify-between text-xs font-semibold mb-1"><span>Siap dibawa</span><span className="num">{pct(ready, all.length)}%</span></div><Progress value={pct(ready, all.length)} tone="gold" h="h-3" /></div></div>
      <div className="space-y-2"><Chips value={dir} onChange={setDir} options={[{ v: 'all', l: 'Semua' }, { v: 'pria_ke_wanita', l: `Dari ${p1} ke ${p2}` }, { v: 'wanita_ke_pria', l: `Dari ${p2} ke ${p1}` }]} /><Chips value={st} onChange={setSt} options={[{ v: 'all', l: 'Semua Status' }, ...ST.map(s => ({ v: s, l: stLbl[s] }))]} /></div>
      {!list.length && <Empty emoji="🎁" text="Belum ada item seserahan." />}
      <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-3">
        {list.map(s => { const link = safeUrl(s.purchaseLink); return (
          <div key={s.id} className="card !p-4 flex flex-col">
            <div className="flex items-start gap-2"><button onClick={() => toggleBuy(s)} aria-label={s.status === 'belum_dibeli' ? 'Tandai sudah dibeli' : 'Tandai belum dibeli'} className="mt-0.5 shrink-0 text-sage-600">{s.status === 'belum_dibeli' ? <Circle size={24} /> : <CheckCircle2 size={24} />}</button><div className="flex-1"><h3 className={cx('font-bold leading-tight', s.status !== 'belum_dibeli' && 'text-ink/70')}>{s.name}</h3><div className="flex flex-wrap gap-1 mt-1"><span className="badge bg-sage-50 text-sage-700">{s.category}</span><span className="badge bg-rose-50 text-rose-700">{s.direction === 'pria_ke_wanita' ? `${p1} → ${p2}` : `${p2} → ${p1}`}</span></div></div></div>
            <div className="mt-3 flex gap-1">{ST.map((x, i) => <div key={x} className={cx('h-1.5 flex-1 rounded-full', i <= ST.indexOf(s.status) ? 'bg-rose-400' : 'bg-black/10')} />)}</div>
            <button onClick={() => cycle(s)} className={cx('badge !py-1.5 !px-3 mt-2 self-start hover:scale-105 transition', stTone[s.status])} title="Klik untuk lanjut ke tahap berikutnya">{stLbl[s.status]} <ChevronRight size={12} /></button>
            <div className="grid grid-cols-2 gap-2 mt-3 text-xs num"><div><div className="text-ink/45">Estimasi</div><b>{rp(s.estimatedPrice)}</b></div><div><div className="text-ink/45">Realisasi</div><b>{s.actualPrice ? rp(s.actualPrice) : 'Belum dibeli'}</b>{s.actualPrice > 0 && s.estimatedPrice > 0 && s.actualPrice !== s.estimatedPrice && <span className={cx('ml-1', s.actualPrice > s.estimatedPrice ? 'text-rose-600' : 'text-sage-700')}>({s.actualPrice > s.estimatedPrice ? '+' : '-'}{rp(Math.abs(s.actualPrice - s.estimatedPrice))})</span>}</div></div>
            {(s.notes || s.buyer) && <p className="text-xs text-ink/55 mt-2">{s.buyer && <>🛒 {s.buyer}{s.notes && ' • '}</>}{s.notes}</p>}
            <div className="flex items-center gap-2 mt-auto pt-3">
              {link ? <a href={link} target="_blank" rel="noopener noreferrer" className="btn-primary !py-1.5 !px-3 text-xs"><ExternalLink size={13} /> Buka Link</a> : <button className="btn-ghost !py-1.5 !px-3 text-xs" onClick={() => setEdit(s)}><Link2 size={13} /> - Tambah link</button>}
              <button className="btn-ghost !py-1.5 !px-3 text-xs" onClick={() => setDoc(s)}><Receipt size={13} /> Kwitansi{data.documents.filter(d => d.linkType === 'seserahan' && d.linkId === s.id).length > 0 && ` (${data.documents.filter(d => d.linkType === 'seserahan' && d.linkId === s.id).length})`}</button><span className="flex-1" /><button className="btn-icon" onClick={() => setEdit(s)}><Pencil size={14} /></button><DelBtn onConfirm={() => remove('seserahanItems', s.id)} />
            </div>
          </div>) })}
      </div>
      {doc && <DocModal doc={{ docType: 'kwitansi', linkType: 'seserahan', linkId: doc.id, amount: doc.actualPrice, date: todayStr(), title: `Kwitansi ${doc.name}` }} onClose={() => setDoc(null)} />}
      {edit && <Form item={edit} onClose={() => setEdit(null)} onSave={i => { upsert('seserahanItems', i as any); setEdit(null) }} />}
    </Page>
  )
}
function Form({ item, onClose, onSave }: { item: Partial<SeserahanItem>; onClose: () => void; onSave: (s: Partial<SeserahanItem>) => void }) {
  const { data } = useApp(); const [f, setF] = useState(item); const [err, setErr] = useState('')
  const go = () => { if (!f.name?.trim()) return setErr('Nama item wajib diisi'); if (f.purchaseLink?.trim() && !safeUrl(f.purchaseLink)) return setErr('Link harus diawali http:// atau https://'); onSave({ ...f, purchaseLink: f.purchaseLink?.trim() }) }
  return (
    <Modal title={item.id ? 'Edit Seserahan' : 'Tambah Seserahan'} onClose={onClose} wide><div className="space-y-3">
      <Field label="Nama Item"><input className="input" value={f.name} onChange={e => setF({ ...f, name: e.target.value })} autoFocus /></Field>
      <div className="grid grid-cols-2 gap-3"><Field label="Kategori"><input className="input" list="kat-ses" value={f.category} onChange={e => setF({ ...f, category: e.target.value })} /><datalist id="kat-ses">{KAT.map(k => <option key={k} value={k} />)}</datalist></Field><Field label="Pihak"><select className="input" value={f.direction} onChange={e => setF({ ...f, direction: e.target.value as any })}><option value="pria_ke_wanita">{data.profile.partner1Name} → {data.profile.partner2Name}</option><option value="wanita_ke_pria">{data.profile.partner2Name} → {data.profile.partner1Name}</option></select></Field></div>
      <div className="grid grid-cols-2 gap-3"><Field label="Estimasi Harga"><MoneyInput value={f.estimatedPrice || 0} onChange={n => setF({ ...f, estimatedPrice: n })} /></Field><Field label="Harga Realisasi"><MoneyInput value={f.actualPrice || 0} onChange={n => setF({ ...f, actualPrice: n })} /></Field></div>
      <Field label="Link Pembelian (Shopee, Tokopedia, TikTok Shop, dll.)"><input className="input" placeholder="https://…" value={f.purchaseLink || ''} onChange={e => setF({ ...f, purchaseLink: e.target.value })} /></Field>
      <div className="grid grid-cols-2 gap-3"><Field label="Status"><select className="input" value={f.status} onChange={e => setF({ ...f, status: e.target.value as any })}>{ST.map(s => <option key={s} value={s}>{stLbl[s]}</option>)}</select></Field><Field label="Penanggung Jawab / Pembeli"><input className="input" value={f.buyer || ''} onChange={e => setF({ ...f, buyer: e.target.value })} /></Field></div>
      <Field label="Catatan (ukuran, warna, varian)"><input className="input" value={f.notes || ''} onChange={e => setF({ ...f, notes: e.target.value })} /></Field>
      {err && <p className="text-sm text-rose-600">{err}</p>}<button className="btn-primary w-full" onClick={go}>Simpan</button></div></Modal>
  )
}
