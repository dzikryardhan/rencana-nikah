import { useState } from 'react'
import { Plus, Pencil, TrendingUp, TrendingDown } from 'lucide-react'
import { useApp } from '../store'
import { rp, gram, usd, posisi, tgl, todayStr, cx, hitungCountdown, pct, addDays } from '../lib'
import { Stat, DelBtn, Empty, Modal, Field, MoneyInput, Progress, DeadlineBadge } from '../ui'
import type { AssetTx } from '../types'

type Kind = 'emas' | 'usd'
const CFG = {
  emas: { key: 'goldTx' as const, mk: 'goldPerGram' as const, tg: 'goldTarget' as const, td: 'goldDeadline' as const, tname: 'Emas', at: 'goldUpdatedAt' as const, emoji: '🪙', unit: 'gram', fmt: gram, priceLbl: 'Harga per gram', mkLbl: 'Harga emas hari ini (per gram)', places: ['Antam (fisik)', 'Pegadaian', 'Tokopedia Emas', 'Bibit', 'Pluang', 'Tabungan Emas Bank'], step: '0.0001' },
  usd: { key: 'usdTx' as const, mk: 'usdRate' as const, tg: 'usdTarget' as const, td: 'usdDeadline' as const, tname: 'Dollar', at: 'usdUpdatedAt' as const, emoji: '💵', unit: 'US$', fmt: usd, priceLbl: 'Kurs per US$', mkLbl: 'Kurs hari ini (Rp per US$)', places: ['Bank', 'Wallet valas', 'Tunai', 'Bibit', 'Pluang'], step: '0.01' },
}
const num = (s: string) => { const n = parseFloat(s.replace(',', '.')); return isNaN(n) ? 0 : n }

export default function AsetTab({ kind }: { kind: Kind }) {
  const c = CFG[kind]
  const { data, upsert, remove, setMarket } = useApp()
  const tx = data[c.key], now = data.market[c.mk]
  const [edit, setEdit] = useState<Partial<AssetTx> | null>(null)
  const [mk, setMk] = useState(now); const [calc, setCalc] = useState(0)
  const p = posisi(tx, now)
  const sorted = [...tx].sort((a, b) => b.date.localeCompare(a.date))
  return (
    <div className="space-y-4">
      <div className="card !p-4 flex flex-wrap items-end gap-3">
        <div className="flex-1 min-w-[200px]"><span className="label">{c.mkLbl}</span><MoneyInput value={mk} onChange={setMk} /></div>
        <button className="btn-primary" disabled={mk === now} onClick={() => setMarket({ [c.mk]: mk, [c.at]: todayStr() })}>Simpan harga</button>
        <p className="text-xs text-ink/50 w-full">{data.market[c.at] ? `Diperbarui ${tgl(data.market[c.at], { short: true })}` : 'Isi manual agar nilai & untung/rugi terhitung'} — perbarui kapan saja.{kind === 'emas' && ' Untuk hitungan jual, pakai harga buyback.'}</p>
      </div>
      <TargetCard kind={kind} holding={p.qty} now={now} />
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <Stat label={kind === 'emas' ? 'Total Emas' : 'Total Dollar'} value={c.fmt(p.qty)} sub={`${c.emoji} ${tx.length} transaksi`} />
        <Stat label="Modal (rata-rata)" value={rp(p.modal)} sub={p.avg ? `${rp(p.avg)} / ${c.unit}` : '-'} />
        <Stat label="Nilai Sekarang" value={now ? rp(p.nilai) : '-'} sub={now ? `${rp(now)} / ${c.unit}` : 'isi harga hari ini'} tone="text-sage-700" />
        <Stat label="Untung / Rugi" value={now && p.modal ? `${p.pl >= 0 ? '+' : '−'}${rp(Math.abs(p.pl))}` : '-'} sub={now && p.modal ? `${p.pl >= 0 ? '+' : ''}${p.plPct.toFixed(1)}%` : undefined} tone={p.pl >= 0 ? 'text-sage-700' : 'text-rose-600'} />
      </div>
      <div className="card !p-4 flex flex-wrap items-center gap-3"><span className="text-sm font-semibold">Kalkulator</span><div className="w-44"><MoneyInput value={calc} onChange={setCalc} placeholder="Nominal Rp" /></div><span className="text-sm num">{now && calc ? <>≈ <b>{c.fmt(calc / now)}</b> pada harga hari ini</> : 'setara berapa ' + c.unit + '?'}</span></div>
      <div className="flex justify-between items-center"><h3 className="h-display text-xl">Riwayat {kind === 'emas' ? 'Emas' : 'Dollar'}</h3><button className="btn-rose" onClick={() => setEdit({ type: 'beli', date: todayStr(), qty: 0, price: now })}><Plus size={15} /> Catat {kind === 'emas' ? 'Emas' : 'Dollar'}</button></div>
      {!sorted.length && <Empty emoji={c.emoji} text={`Belum ada catatan ${kind === 'emas' ? 'emas' : 'dollar'}.`} />}
      <div className="space-y-2">{sorted.map(t => (
        <div key={t.id} className="card !p-3 flex items-center gap-3">
          <div className={cx('h-9 w-9 grid place-items-center rounded-full text-white shrink-0', t.type === 'beli' ? 'bg-sage-500' : 'bg-rose-500')}>{t.type === 'beli' ? <TrendingUp size={16} /> : <TrendingDown size={16} />}</div>
          <div className="min-w-0 flex-1"><div className="text-sm font-semibold num">{t.type === 'beli' ? 'Beli' : 'Jual'} {c.fmt(t.qty)}</div><div className="text-[11px] text-ink/50">{tgl(t.date, { short: true })} • {rp(t.price)}/{c.unit}{t.place && ` • ${t.place}`}{t.notes && ` • ${t.notes}`}</div></div>
          <div className="text-sm font-bold num">{rp(t.qty * t.price)}</div>
          <button className="btn-icon" onClick={() => setEdit(t)}><Pencil size={14} /></button><DelBtn onConfirm={() => remove(c.key, t.id)} />
        </div>))}</div>
      {edit && <TxForm kind={kind} item={edit} holding={p.qty} onClose={() => setEdit(null)} onSave={i => { upsert(c.key, i as any); setEdit(null) }} />}
    </div>
  )
}

function TxForm({ kind, item, holding, onClose, onSave }: { kind: Kind; item: Partial<AssetTx>; holding: number; onClose: () => void; onSave: (t: Partial<AssetTx>) => void }) {
  const c = CFG[kind]
  const [f, setF] = useState(item); const [q, setQ] = useState(item.qty ? String(item.qty) : '')
  const [mode, setMode] = useState<'unit' | 'total'>('unit'); const [total, setTotal] = useState(0); const [err, setErr] = useState('')
  const qty = num(q); const price = mode === 'unit' ? f.price || 0 : qty > 0 ? Math.round(total / qty) : 0
  const go = () => {
    if (qty <= 0) return setErr(`Jumlah ${c.unit} wajib diisi`)
    if (price <= 0) return setErr(mode === 'unit' ? `${c.priceLbl} wajib diisi` : 'Total bayar wajib diisi')
    const other = item.id && item.type === 'beli' ? item.qty || 0 : item.id && item.type === 'jual' ? -(item.qty || 0) : 0
    if (f.type === 'jual' && qty > holding - other + 1e-9) return setErr(`Jumlah jual melebihi kepemilikan (${c.fmt(Math.max(0, holding - other))})`)
    onSave({ ...f, qty, price })
  }
  return (
    <Modal title={item.id ? 'Edit Transaksi' : `Catat ${kind === 'emas' ? 'Emas' : 'Dollar'}`} onClose={onClose}><div className="space-y-3">
      <div className="grid grid-cols-2 gap-2 p-1 rounded-full bg-black/5">{(['beli', 'jual'] as const).map(t => <button key={t} onClick={() => setF({ ...f, type: t })} className={cx('rounded-full py-2 text-sm font-semibold transition', f.type === t ? (t === 'beli' ? 'bg-sage-600 text-white' : 'bg-rose-500 text-white') : 'text-ink/60')}>{t === 'beli' ? '+ Beli' : '− Jual'}</button>)}</div>
      <div className="grid grid-cols-2 gap-3"><Field label={`Jumlah (${c.unit})`}><input className="input num" inputMode="decimal" step={c.step} value={q} onChange={e => setQ(e.target.value)} placeholder="0" autoFocus /></Field><Field label="Tanggal"><input type="date" className="input" value={f.date} onChange={e => setF({ ...f, date: e.target.value })} /></Field></div>
      <div className="flex gap-2 text-xs">{(['unit', 'total'] as const).map(m => <button key={m} onClick={() => setMode(m)} className={cx('badge !py-1.5 !px-3', mode === m ? 'bg-ink text-white' : 'bg-black/5')}>{m === 'unit' ? `Input ${c.priceLbl.toLowerCase()}` : 'Input total bayar'}</button>)}</div>
      {mode === 'unit' ? <Field label={c.priceLbl}><MoneyInput value={f.price || 0} onChange={n => setF({ ...f, price: n })} /></Field> : <Field label="Total dibayar / diterima"><MoneyInput value={total} onChange={setTotal} /></Field>}
      <div className="rounded-2xl bg-sage-50 px-3 py-2 text-sm num">{mode === 'unit' ? <>Total: <b>{rp(qty * price)}</b></> : <>{c.priceLbl}: <b>{price ? rp(price) : '-'}</b></>}</div>
      <div className="grid grid-cols-2 gap-3"><Field label="Tempat"><input className="input" list={'pl-' + kind} value={f.place || ''} onChange={e => setF({ ...f, place: e.target.value })} /><datalist id={'pl-' + kind}>{c.places.map(p => <option key={p} value={p} />)}</datalist></Field><Field label="Catatan"><input className="input" value={f.notes || ''} onChange={e => setF({ ...f, notes: e.target.value })} /></Field></div>
      {err && <p className="text-sm text-rose-600">{err}</p>}<button className="btn-primary w-full" onClick={go}>Simpan</button></div></Modal>
  )
}

function TargetCard({ kind, holding, now }: { kind: Kind; holding: number; now: number }) {
  const c = CFG[kind]; const { data, setMarket } = useApp()
  const target = data.market[c.tg] || 0, dl = data.market[c.td]; const [open, setOpen] = useState(false)
  const d = hitungCountdown(dl), sisa = Math.max(0, target - holding), done = target > 0 && holding >= target
  const bln = d !== null && d > 0 && sisa > 0 ? sisa / Math.max(1, d / 30.44) : 0, mgg = d !== null && d > 0 && sisa > 0 ? sisa / Math.max(1, d / 7) : 0
  return (
    <div className="card !p-4">
      <div className="flex items-center justify-between gap-2"><h3 className="font-bold">🎯 Target {c.tname}</h3><div className="flex items-center gap-2">{target > 0 && <DeadlineBadge days={d} done={done} />}<button className="btn-ghost !py-1 !px-3 text-xs" onClick={() => setOpen(true)}>{target > 0 ? 'Ubah' : 'Atur Target'}</button></div></div>
      {target > 0 ? (<div className="mt-3 space-y-2">
        <div className="flex justify-between items-baseline"><span className="h-display text-xl num">{c.fmt(holding)}</span><span className="text-xs text-ink/50 num">dari {c.fmt(target)} • {pct(holding, target)}%</span></div>
        <Progress value={pct(holding, target)} tone={done ? 'sage' : d !== null && d < 0 ? 'red' : 'rose'} h="h-2.5" />
        <p className="text-xs text-ink/55">{done ? 'Target tercapai 🎉' : <>Kurang <b className="num">{c.fmt(sisa)}</b>{now > 0 && <> (≈ {rp(sisa * now)})</>}{dl && <> • batas {tgl(dl, { short: true })}</>}</>}</p>
        {bln > 0 && <div className="rounded-2xl bg-sage-50 px-3 py-2 text-xs text-sage-900 num">💡 Tambah <b>{c.fmt(Math.ceil(bln * 10000) / 10000)}</b>/bulan{now > 0 && <> (≈ {rp(Math.ceil((bln * now) / 1000) * 1000)})</>} atau <b>{c.fmt(Math.ceil(mgg * 10000) / 10000)}</b>/minggu</div>}
      </div>) : <p className="text-sm text-ink/55 mt-2">Tentukan target {kind === 'emas' ? 'gram emas' : 'jumlah dollar'} dan batas waktunya.</p>}
      {open && <TargetForm kind={kind} target={target} deadline={dl} onClose={() => setOpen(false)} onSave={(q, dd) => { setMarket({ [c.tg]: q, [c.td]: dd }); setOpen(false) }} />}
    </div>
  )
}
function TargetForm({ kind, target, deadline, onClose, onSave }: { kind: Kind; target: number; deadline?: string; onClose: () => void; onSave: (q: number | undefined, d: string | undefined) => void }) {
  const c = CFG[kind]; const [q, setQ] = useState(target ? String(target) : ''); const [d, setD] = useState(deadline || addDays(365)); const [err, setErr] = useState('')
  return (
    <Modal title={`Target ${c.tname}`} onClose={onClose}><div className="space-y-3">
      <Field label={`Target jumlah (${c.unit})`}><input className="input num" inputMode="decimal" value={q} onChange={e => setQ(e.target.value)} placeholder={kind === 'emas' ? 'mis. 50' : 'mis. 5000'} autoFocus /></Field>
      <Field label="Batas waktu (deadline)"><input type="date" className="input" value={d} onChange={e => setD(e.target.value)} /></Field>
      {err && <p className="text-sm text-rose-600">{err}</p>}
      <div className="flex gap-2">{target > 0 && <button className="btn-ghost !text-rose-600" onClick={() => onSave(undefined, undefined)}>Hapus target</button>}<button className="btn-primary flex-1" onClick={() => { const n = num(q); if (n <= 0) return setErr('Isi target lebih dari 0'); if (!d) return setErr('Isi batas waktu'); onSave(n, d) }}>Simpan</button></div></div></Modal>
  )
}
