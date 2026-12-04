import { useState } from 'react'
import { Plus, X, Upload } from 'lucide-react'
import { Modal, Field, MoneyInput } from '../ui'
import { useApp } from '../store'
import { addDays, kompresFoto, planSaldo, safeUrl, todayStr, uid, KAT_TABUNGAN } from '../lib'
import type { SavingsPlan, SavingsTransaction } from '../types'

export function ProfileModal({ onClose }: { onClose: () => void }) {
  const { data, setProfile } = useApp()
  const [p, setP] = useState(data.profile)
  const [err, setErr] = useState('')
  const set = (k: keyof typeof p, v: string) => setP(s => ({ ...s, [k]: v }))
  const pick = async (f?: File) => { if (!f) return; try { set('couplePhoto', await kompresFoto(f)); setErr('') } catch (e: any) { setErr(e.message) } }
  return (
    <Modal title="Profil, Foto & Tanggal Penting" onClose={onClose} wide>
      <div className="space-y-4">
        <div className="flex items-center gap-4">
          <div className="h-24 w-24 rounded-3xl bg-rose-100 overflow-hidden grid place-items-center text-3xl shrink-0">{p.couplePhoto ? <img src={p.couplePhoto} className="h-full w-full object-cover" alt="" /> : '💑'}</div>
          <div className="flex-1 space-y-2">
            <div className="flex flex-wrap gap-2"><label className="btn-primary cursor-pointer"><Upload size={14} /> Upload Foto<input type="file" accept="image/*" hidden onChange={e => pick(e.target.files?.[0])} /></label>{p.couplePhoto && <button className="btn-ghost" onClick={() => set('couplePhoto', '')}>Hapus Foto</button>}</div>
            <input className="input" placeholder="atau tempel URL gambar https://…" value={p.couplePhoto?.startsWith('data:') ? '' : p.couplePhoto || ''} onChange={e => set('couplePhoto', e.target.value.trim() === '' || safeUrl(e.target.value) ? e.target.value : p.couplePhoto || '')} />
            {err && <p className="text-xs text-rose-600">{err}</p>}
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3"><Field label="Nama Pria"><input className="input" value={p.partner1Name} onChange={e => set('partner1Name', e.target.value)} /></Field><Field label="Nama Wanita"><input className="input" value={p.partner2Name} onChange={e => set('partner2Name', e.target.value)} /></Field></div>
        <div className="grid grid-cols-2 gap-3"><Field label="Tanggal Lamaran"><input type="date" className="input" value={p.engagementDate} onChange={e => set('engagementDate', e.target.value)} /></Field><Field label="Lokasi / Catatan Lamaran"><input className="input" value={p.engagementLocation || ''} onChange={e => set('engagementLocation', e.target.value)} /></Field></div>
        <div className="grid grid-cols-3 gap-3"><Field label="Tanggal Pernikahan"><input type="date" className="input" value={p.weddingDate} onChange={e => set('weddingDate', e.target.value)} /></Field><Field label="Jam"><input type="time" className="input" value={p.weddingTime || ''} onChange={e => set('weddingTime', e.target.value)} /></Field><Field label="Lokasi"><input className="input" value={p.weddingLocation || ''} onChange={e => set('weddingLocation', e.target.value)} /></Field></div>
        <button className="btn-rose w-full" onClick={() => { setProfile({ ...p, partner1Name: p.partner1Name.trim() || 'Calon Suami', partner2Name: p.partner2Name.trim() || 'Calon Istri' }); onClose() }}>Simpan</button>
      </div>
    </Modal>
  )
}

export function SetorModal({ onClose, planId, tx }: { onClose: () => void; planId?: string; tx?: SavingsTransaction }) {
  const { data, upsert } = useApp()
  const [f, setF] = useState<Partial<SavingsTransaction>>(tx || { planId: planId || data.savingsPlans[0]?.id, type: 'setor', amount: 0, date: todayStr(), contributor: 'Bersama', notes: '' })
  const [err, setErr] = useState('')
  const plan = data.savingsPlans.find(p => p.id === f.planId)
  const save = () => {
    if (!plan) return setErr('Pilih plan dulu')
    if (!f.amount) return setErr('Nominal wajib diisi')
    if (f.type === 'tarik') { const other = tx?.id && tx.planId === plan.id ? (tx.type === 'tarik' ? -tx.amount : tx.amount) : 0; if (f.amount > planSaldo(plan, data.savingsTransactions) - other) return setErr('Saldo plan tidak cukup untuk penarikan ini') }
    upsert('savingsTransactions', f as any); onClose()
  }
  const who = [data.profile.partner1Name, data.profile.partner2Name, 'Bersama']
  return (
    <Modal title={tx?.id ? 'Edit Transaksi' : 'Catat Tabungan'} onClose={onClose}>
      <div className="space-y-3">
        <div className="grid grid-cols-2 gap-2 p-1 rounded-full bg-black/5">{(['setor', 'tarik'] as const).map(t => <button key={t} onClick={() => setF({ ...f, type: t })} className={`rounded-full py-2 text-sm font-semibold transition ${f.type === t ? (t === 'setor' ? 'bg-sage-600 text-white' : 'bg-rose-500 text-white') : 'text-ink/60'}`}>{t === 'setor' ? '+ Setor' : '− Tarik'}</button>)}</div>
        <Field label="Plan Tujuan"><select className="input" value={f.planId} onChange={e => setF({ ...f, planId: e.target.value })}>{data.savingsPlans.map(p => <option key={p.id} value={p.id}>{p.title}</option>)}</select></Field>
        <Field label="Nominal"><MoneyInput value={f.amount || 0} onChange={n => setF({ ...f, amount: n })} placeholder="0" /></Field>
        <div className="grid grid-cols-2 gap-3"><Field label="Tanggal"><input type="date" className="input" value={f.date} onChange={e => setF({ ...f, date: e.target.value })} /></Field><Field label="Penyetor"><select className="input" value={f.contributor} onChange={e => setF({ ...f, contributor: e.target.value })}>{who.map(w => <option key={w}>{w}</option>)}</select></Field></div>
        <Field label="Catatan"><input className="input" value={f.notes || ''} onChange={e => setF({ ...f, notes: e.target.value })} /></Field>
        {err && <p className="text-sm text-rose-600">{err}</p>}
        <button className="btn-primary w-full" onClick={save} disabled={!data.savingsPlans.length}>Simpan</button>
      </div>
    </Modal>
  )
}

export function PlanModal({ onClose, plan }: { onClose: () => void; plan?: SavingsPlan }) {
  const { data, upsert } = useApp()
  const [f, setF] = useState<Partial<SavingsPlan>>(plan || { title: '', planType: 'finansial', category: 'pernikahan', targetAmount: 0, currentAmount: 0, deadline: addDays(180), accountName: '', priority: 'sedang', milestones: [], notes: '' })
  const [custom, setCustom] = useState(plan ? !(plan.category in KAT_TABUNGAN) : false)
  const [err, setErr] = useState('')
  const ms = f.milestones || []
  const save = () => {
    if (!f.title?.trim()) return setErr('Nama plan wajib diisi')
    if (!f.deadline) return setErr('Deadline wajib diisi')
    if (f.planType === 'finansial' && !f.targetAmount) return setErr('Target nominal wajib untuk tabungan finansial')
    if (custom && !f.category?.trim()) return setErr('Isi nama kategori')
    upsert('savingsPlans', { ...f, title: f.title.trim(), targetAmount: f.planType === 'umum' ? f.targetAmount || 0 : f.targetAmount, milestones: ms.filter(m => m.title.trim()) } as any); onClose()
  }
  void data
  return (
    <Modal title={plan ? 'Edit Plan & Deadline' : 'Tambah Plan / Target Baru'} onClose={onClose} wide>
      <div className="space-y-3">
        <Field label="Nama Plan / Target"><input className="input" value={f.title} onChange={e => setF({ ...f, title: e.target.value })} placeholder="mis. DP Rumah Pertama" autoFocus /></Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Kategori"><select className="input" value={custom ? '__c' : f.category} onChange={e => { if (e.target.value === '__c') { setCustom(true); setF({ ...f, category: '' }) } else { setCustom(false); setF({ ...f, category: e.target.value }) } }}>{Object.entries(KAT_TABUNGAN).map(([k, v]) => <option key={k} value={k}>{v.emoji} {v.label}</option>)}<option value="__c">✏️ Custom…</option></select></Field>
          <Field label="Jenis Target"><select className="input" value={f.planType} onChange={e => setF({ ...f, planType: e.target.value as any })}><option value="finansial">Tabungan Finansial</option><option value="umum">Target / Plan Umum</option></select></Field>
        </div>
        {custom && <Field label="Nama Kategori Custom"><input className="input" value={f.category} onChange={e => setF({ ...f, category: e.target.value })} /></Field>}
        <div className="grid grid-cols-2 gap-3"><Field label={`Target Nominal${f.planType === 'umum' ? ' (opsional)' : ''}`}><MoneyInput value={f.targetAmount || 0} onChange={n => setF({ ...f, targetAmount: n })} /></Field><Field label="Saldo Awal"><MoneyInput value={f.currentAmount || 0} onChange={n => setF({ ...f, currentAmount: n })} /></Field></div>
        <div className="grid grid-cols-3 gap-3"><Field label="Deadline *"><input type="date" className="input" value={f.deadline} onChange={e => setF({ ...f, deadline: e.target.value })} /></Field><Field label="Tempat Simpan"><input className="input" value={f.accountName || ''} onChange={e => setF({ ...f, accountName: e.target.value })} placeholder="BCA Bersama" /></Field><Field label="Prioritas"><select className="input" value={f.priority} onChange={e => setF({ ...f, priority: e.target.value as any })}><option value="tinggi">Tinggi</option><option value="sedang">Sedang</option><option value="rendah">Rendah</option></select></Field></div>
        <div><span className="label">Sub-Target / Milestone (opsional)</span><div className="space-y-2">{ms.map((m, i) => <div key={m.id} className="flex gap-2"><input className="input" value={m.title} onChange={e => setF({ ...f, milestones: ms.map((x, j) => j === i ? { ...x, title: e.target.value } : x) })} /><button className="btn-icon" onClick={() => setF({ ...f, milestones: ms.filter((_, j) => j !== i) })}><X size={16} /></button></div>)}<button className="btn-ghost !py-1.5" onClick={() => setF({ ...f, milestones: [...ms, { id: uid(), title: '', done: false }] })}><Plus size={14} /> Tambah langkah</button></div></div>
        <Field label="Catatan"><textarea rows={2} className="input" value={f.notes || ''} onChange={e => setF({ ...f, notes: e.target.value })} /></Field>
        {err && <p className="text-sm text-rose-600">{err}</p>}
        <button className="btn-rose w-full" onClick={save}>{plan ? 'Simpan Perubahan' : 'Buat Plan'}</button>
      </div>
    </Modal>
  )
}
