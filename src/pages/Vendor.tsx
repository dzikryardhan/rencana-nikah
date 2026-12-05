import { useState } from 'react'
import { Plus, Pencil, Phone, Mail, MessageCircle, Receipt, CalendarClock } from 'lucide-react'
import { useApp } from '../store'
import { rp, pct, tgl, hitungCountdown, waLink, telLink, todayStr, cx } from '../lib'
import { Page, Stat, Progress, Chips, DelBtn, Empty, Modal, Field, MoneyInput } from '../ui'
import { DocModal } from './Dokumen'
import type { Vendor } from '../types'

const ST = ['prospek', 'negosiasi', 'booking', 'kontrak', 'lunas', 'batal'] as const
const stLbl: Record<string, string> = { prospek: 'Prospek', negosiasi: 'Negosiasi', booking: 'Booking / DP', kontrak: 'Kontrak Ditandatangani', lunas: 'Lunas', batal: 'Batal' }
const stTone: Record<string, string> = { prospek: 'bg-black/5 text-ink/60', negosiasi: 'bg-gold-100 text-yellow-800', booking: 'bg-rose-100 text-rose-700', kontrak: 'bg-sage-100 text-sage-700', lunas: 'bg-sage-500 text-white', batal: 'bg-black/10 text-ink/40 line-through' }
export const VENDOR_KAT = ['Gedung & Venue', 'Katering', 'MUA & Busana', 'Dekorasi & Pelaminan', 'Dokumentasi', 'MC & Hiburan', 'Undangan', 'Hantaran & Seserahan', 'Transport', 'Lainnya']

export default function VendorPage() {
  const { data, upsert, remove } = useApp()
  const [st, setSt] = useState<'all' | Vendor['contractStatus']>('all'); const [kt, setKt] = useState('all')
  const [edit, setEdit] = useState<Partial<Vendor> | null>(null); const [doc, setDoc] = useState<Vendor | null>(null)
  const all = data.vendors
  const list = all.filter(v => (st === 'all' || v.contractStatus === st) && (kt === 'all' || v.category === kt))
  const aktif = all.filter(v => v.contractStatus !== 'batal')
  const signed = aktif.filter(v => v.contractStatus === 'kontrak' || v.contractStatus === 'lunas').length
  const deal = aktif.reduce((a, v) => a + v.dealPrice, 0), paid = aktif.reduce((a, v) => a + v.paidAmount, 0)
  const kats = ['all', ...Array.from(new Set([...VENDOR_KAT.filter(k => all.some(v => v.category === k)), ...all.map(v => v.category)]))]
  return (
    <Page title="Vendor" sub="Daftar vendor, kontak, dan status kontrak dalam satu tempat." actions={<button className="btn-rose" onClick={() => setEdit({ name: '', category: VENDOR_KAT[0], contractStatus: 'prospek', dealPrice: 0, paidAmount: 0 })}><Plus size={15} /> Tambah Vendor</button>}>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3"><Stat label="Vendor Aktif" value={aktif.length} sub={`${signed} sudah kontrak/lunas`} /><Stat label="Total Deal" value={rp(deal)} /><Stat label="Sudah Dibayar" value={rp(paid)} tone="text-sage-700" /><Stat label="Sisa Tagihan" value={rp(Math.max(0, deal - paid))} tone="text-rose-600" /></div>
      <div className="space-y-2"><Chips value={st} onChange={setSt} options={[{ v: 'all', l: 'Semua Status' }, ...ST.map(s => ({ v: s, l: stLbl[s] }))]} /><Chips value={kt} onChange={setKt} options={kats.map(k => ({ v: k, l: k === 'all' ? 'Semua Kategori' : k }))} /></div>
      {!list.length && <Empty emoji="🤝" text="Belum ada vendor yang cocok." />}
      <div className="grid md:grid-cols-2 gap-4">{list.map(v => { const wa = waLink(v.phone), tel = telLink(v.phone), nd = data.documents.filter(d => d.linkType === 'vendor' && d.linkId === v.id).length, dl = hitungCountdown(v.deadline), late = dl !== null && dl < 0 && !['kontrak', 'lunas', 'batal'].includes(v.contractStatus); return (
        <div key={v.id} className={cx('card', late && 'ring-2 ring-rose-200')}>
          <div className="flex items-start justify-between gap-2"><div className="min-w-0"><h3 className="font-bold leading-tight">{v.name}</h3><span className="badge bg-sage-50 text-sage-700 mt-1">{v.category}</span></div>
            <select aria-label="Status kontrak" className={cx('badge !py-1.5 !px-2.5 border-0 cursor-pointer outline-none', stTone[v.contractStatus])} value={v.contractStatus} onChange={e => upsert('vendors', { id: v.id, contractStatus: e.target.value as any })}>{ST.map(s => <option key={s} value={s} className="text-ink bg-white no-underline">{stLbl[s]}</option>)}</select></div>
          {(v.contactName || v.phone || v.email) && <div className="mt-3 text-sm space-y-1">{v.contactName && <div className="font-semibold">{v.contactName}</div>}{v.phone && <div className="text-ink/60 num">{v.phone}</div>}{v.email && <div className="text-ink/60 truncate">{v.email}</div>}</div>}
          <div className="flex flex-wrap gap-1.5 mt-2">{wa && <a href={wa} target="_blank" rel="noopener noreferrer" className="btn-primary !py-1 !px-3 text-xs"><MessageCircle size={12} /> WhatsApp</a>}{tel && <a href={tel} className="btn-ghost !py-1 !px-3 text-xs"><Phone size={12} /> Telepon</a>}{v.email && <a href={`mailto:${v.email}`} className="btn-ghost !py-1 !px-3 text-xs"><Mail size={12} /> Email</a>}</div>
          {v.dealPrice > 0 && <div className="mt-3"><div className="flex justify-between text-xs num"><span>Dibayar <b>{rp(v.paidAmount)}</b></span><span className="text-ink/50">dari {rp(v.dealPrice)} • {pct(v.paidAmount, v.dealPrice)}%</span></div><Progress value={pct(v.paidAmount, v.dealPrice)} tone={v.paidAmount >= v.dealPrice ? 'sage' : 'rose'} /></div>}
          {v.deadline && <p className={cx('text-xs mt-2 inline-flex items-center gap-1', late ? 'text-rose-600 font-semibold' : 'text-ink/55')}><CalendarClock size={12} /> Batas keputusan/kontrak {tgl(v.deadline, { short: true })}{late && ' • lewat'}</p>}
          {v.notes && <p className="text-xs text-ink/55 mt-1 italic">“{v.notes}”</p>}
          <div className="flex items-center gap-1.5 mt-3 pt-3 border-t border-black/5"><button className="btn-ghost !py-1 !px-3 text-xs" onClick={() => setDoc(v)}><Receipt size={12} /> + Kwitansi{nd > 0 && ` (${nd})`}</button><span className="flex-1" /><button className="btn-icon" onClick={() => setEdit(v)}><Pencil size={14} /></button><DelBtn onConfirm={() => remove('vendors', v.id)} /></div>
        </div>) })}</div>
      {edit && <Form item={edit} onClose={() => setEdit(null)} onSave={i => { upsert('vendors', i as any); setEdit(null) }} />}
      {doc && <DocModal doc={{ docType: 'kwitansi', linkType: 'vendor', linkId: doc.id, amount: 0, date: todayStr(), title: `Kwitansi ${doc.name}` }} onClose={() => setDoc(null)} />}
    </Page>
  )
}
function Form({ item, onClose, onSave }: { item: Partial<Vendor>; onClose: () => void; onSave: (v: Partial<Vendor>) => void }) {
  const [f, setF] = useState(item); const [err, setErr] = useState('')
  const go = () => { if (!f.name?.trim()) return setErr('Nama vendor wajib diisi'); if (f.paidAmount! > 0 && f.dealPrice! > 0 && f.paidAmount! > f.dealPrice!) return setErr('Dibayar tidak boleh melebihi harga deal'); onSave({ ...f, name: f.name.trim() }) }
  return <Modal title={item.id ? 'Edit Vendor' : 'Tambah Vendor'} onClose={onClose} wide><div className="space-y-3">
    <div className="grid grid-cols-2 gap-3"><Field label="Nama Vendor"><input className="input" value={f.name} onChange={e => setF({ ...f, name: e.target.value })} autoFocus /></Field><Field label="Kategori"><input className="input" list="kat-v" value={f.category} onChange={e => setF({ ...f, category: e.target.value })} /><datalist id="kat-v">{VENDOR_KAT.map(k => <option key={k} value={k} />)}</datalist></Field></div>
    <div className="grid grid-cols-2 gap-3"><Field label="Nama Kontak"><input className="input" value={f.contactName || ''} onChange={e => setF({ ...f, contactName: e.target.value })} /></Field><Field label="No. HP / WhatsApp"><input className="input" inputMode="tel" placeholder="0812…" value={f.phone || ''} onChange={e => setF({ ...f, phone: e.target.value })} /></Field></div>
    <div className="grid grid-cols-2 gap-3"><Field label="Email"><input type="email" className="input" value={f.email || ''} onChange={e => setF({ ...f, email: e.target.value })} /></Field><Field label="Status Kontrak"><select className="input" value={f.contractStatus} onChange={e => setF({ ...f, contractStatus: e.target.value as any })}>{ST.map(s => <option key={s} value={s}>{stLbl[s]}</option>)}</select></Field></div>
    <div className="grid grid-cols-3 gap-3"><Field label="Harga Deal"><MoneyInput value={f.dealPrice || 0} onChange={n => setF({ ...f, dealPrice: n })} /></Field><Field label="Sudah Dibayar"><MoneyInput value={f.paidAmount || 0} onChange={n => setF({ ...f, paidAmount: n })} /></Field><Field label="Batas Keputusan"><input type="date" className="input" value={f.deadline || ''} onChange={e => setF({ ...f, deadline: e.target.value })} /></Field></div>
    <Field label="Catatan"><textarea rows={2} className="input" value={f.notes || ''} onChange={e => setF({ ...f, notes: e.target.value })} /></Field>
    {err && <p className="text-sm text-rose-600">{err}</p>}<button className="btn-primary w-full" onClick={go}>Simpan</button></div></Modal>
}
