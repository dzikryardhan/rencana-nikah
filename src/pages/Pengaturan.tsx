import { useRef, useState } from 'react'
import { Users } from 'lucide-react'
import { Download, Upload, Trash2, Sparkles, Camera } from 'lucide-react'
import { useApp, migrate } from '../store'
import { blank, starter } from '../starter'
import { Page, Modal } from '../ui'
import { ProfileModal } from './modals'
import type { AppDataState } from '../types'

export default function Pengaturan() {
  const { data, setData, saveError, files } = useApp()
  const [profil, setProfil] = useState(false); const [imp, setImp] = useState<AppDataState | null>(null); const [impFiles, setImpFiles] = useState<Record<string, string>>({}); const [msg, setMsg] = useState(''); const [rst, setRst] = useState<'' | 'blank' | 'starter'>('')
  const file = useRef<HTMLInputElement>(null)
  const exp = async () => { const __files: Record<string, string> = {}; for (const d of data.documents) if (d.fileId) { const f = await files.get(d.fileId); if (f) __files[d.fileId] = f } const b = new Blob([JSON.stringify({ ...data, __files }, null, 2)], { type: 'application/json' }); const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = `rencana-nikah-${new Date().toISOString().slice(0, 10)}.json`; a.click(); URL.revokeObjectURL(a.href) }
  const pick = async (f?: File) => { if (!f) return; try { const j = JSON.parse(await f.text()); if (!j || typeof j !== 'object' || !j.profile || !Array.isArray(j.savingsPlans)) throw new Error(); setImp(migrate(j)); setImpFiles(j.__files || {}); setMsg('') } catch { setMsg('File tidak valid — pilih file backup .json dari aplikasi ini.') } if (file.current) file.current.value = '' }
  const n = (d: AppDataState) => `${d.savingsPlans.length} plan, ${d.budgetItems.length} anggaran, ${d.seserahanItems.length} seserahan, ${d.prepTasks.length} tugas, ${d.premaritalLessons.length} materi`
  return (
    <Page title="Pengaturan" sub="Profil, foto, tanggal penting, dan backup data.">
      {saveError && <div className="card !bg-rose-50 text-rose-700 text-sm">⚠️ Penyimpanan browser penuh — data terbaru belum tersimpan. Export backup sekarang & kurangi ukuran foto.</div>}
      <section className="card flex items-center gap-4"><div className="h-16 w-16 rounded-2xl bg-rose-100 overflow-hidden grid place-items-center text-2xl">{data.profile.couplePhoto ? <img src={data.profile.couplePhoto} className="h-full w-full object-cover" alt="" /> : '💑'}</div><div className="flex-1"><div className="font-bold">{data.profile.partner1Name} & {data.profile.partner2Name}</div><div className="text-xs text-ink/50">Foto, nama, tanggal lamaran & pernikahan</div></div><button className="btn-primary" onClick={() => setProfil(true)}><Camera size={15} /> Edit Profil</button></section>
      <SyncCard />
      <section className="card space-y-3"><h2 className="h-display text-xl">💾 Backup & Pindah Perangkat</h2><p className="text-sm text-ink/60">Data tersimpan di browser perangkat ini. Export ke file .json untuk cadangan atau memindahkan ke HP/laptop lain.</p>
        <div className="flex flex-wrap gap-2"><button className="btn-primary" onClick={exp}><Download size={15} /> Export Data (.json)</button><button className="btn-ghost" onClick={() => file.current?.click()}><Upload size={15} /> Import Data (.json)</button><input ref={file} type="file" accept="application/json,.json" hidden onChange={e => pick(e.target.files?.[0])} /></div>{msg && <p className="text-sm text-rose-600">{msg}</p>}</section>
      <section className="card space-y-3"><h2 className="h-display text-xl">🔄 Mulai Ulang</h2><div className="flex flex-wrap gap-2"><button className="btn-ghost" onClick={() => setRst('starter')}><Sparkles size={15} /> Muat Data Contoh</button><button className="btn-ghost !text-rose-600" onClick={() => setRst('blank')}><Trash2 size={15} /> Kosongkan Semua Data</button></div></section>
      {profil && <ProfileModal onClose={() => setProfil(false)} />}
      {imp && <Modal title="Import Backup?" onClose={() => setImp(null)}><div className="space-y-3 text-sm"><p>File berisi: <b>{n(imp)}</b> untuk <b>{imp.profile.partner1Name} & {imp.profile.partner2Name}</b>.</p><p className="text-rose-600">Semua data saat ini ({n(data)}) akan ditimpa.</p><div className="flex gap-2"><button className="btn-ghost flex-1" onClick={() => setImp(null)}>Batal</button><button className="btn-rose flex-1" onClick={async () => { for (const [id, d] of Object.entries(impFiles)) await files.save(id, d); setData(imp); setImp(null) }}>Timpa & Pulihkan</button></div></div></Modal>}
      {rst && <Modal title={rst === 'blank' ? 'Kosongkan Semua Data?' : 'Muat Data Contoh?'} onClose={() => setRst('')}><div className="space-y-3 text-sm"><p className="text-rose-600">Semua data saat ini akan hilang. Disarankan export backup dulu.</p><div className="flex gap-2"><button className="btn-ghost flex-1" onClick={() => setRst('')}>Batal</button><button className="btn-rose flex-1" onClick={() => { setData(rst === 'blank' ? blank() : starter()); setRst('') }}>Ya, lanjutkan</button></div></div></Modal>}
    </Page>
  )
}

const lbl: Record<string, string> = { off: 'Belum tersambung', ok: 'Tersinkron', saving: 'Menyimpan…', offline: 'Offline — data tersimpan di perangkat', 'pin-salah': 'PIN ditolak server', error: 'Server bermasalah' }
function SyncCard() {
  const { sync } = useApp()
  const [pin, setPin] = useState(''); const [err, setErr] = useState(''); const [busy, setBusy] = useState(false)
  const [found, setFound] = useState<{ pin: string; pr: Awaited<ReturnType<typeof sync.probe>> } | null>(null)
  const go = async () => { if (pin.trim().length < 4) return setErr('PIN minimal 4 karakter'); setBusy(true); setErr(''); const pr = await sync.probe(pin.trim()); setBusy(false); if (!pr.ok) return setErr(pr.error!); if (pr.rev && pr.data) setFound({ pin: pin.trim(), pr }); else { const e = await sync.connect(pin.trim(), pr, false); if (e) setErr(e) } }
  const fin = async (useServer: boolean) => { if (!found) return; const e = await sync.connect(found.pin, found.pr, useServer); setFound(null); if (e) setErr(e) }
  return (
    <section className="card space-y-3">
      <h2 className="h-display text-xl flex items-center gap-2"><Users size={20} /> Sinkron Berdua</h2>
      {sync.on ? (<>
        <p className="text-sm"><span className={'badge ' + (sync.status === 'ok' ? 'bg-sage-100 text-sage-700' : sync.status === 'saving' ? 'bg-gold-100 text-yellow-800' : 'bg-rose-100 text-rose-700')}>{lbl[sync.status]}</span></p>
        <p className="text-sm text-ink/60">Perubahan Anda dan pasangan tampil di kedua HP otomatis (cek tiap 5 detik). Bila mengedit item yang sama bersamaan, perubahan terakhir yang tersimpan menang.</p>
        {sync.notice && <p className="text-sm text-rose-600">{sync.notice}</p>}
        <button className="btn-ghost" onClick={sync.disconnect}>Putuskan sinkron di perangkat ini</button>
      </>) : (<>
        <p className="text-sm text-ink/60">Masukkan PIN bersama (sama di HP Anda dan pasangan) agar data tersimpan online dan bisa diedit berdua.</p>
        <div className="flex gap-2"><input className="input" type="password" autoComplete="off" placeholder="PIN bersama" value={pin} onChange={e => setPin(e.target.value)} onKeyDown={e => e.key === 'Enter' && go()} /><button className="btn-primary" disabled={busy} onClick={go}>{busy ? '…' : 'Sambungkan'}</button></div>
        {err && <p className="text-sm text-rose-600">{err}</p>}
      </>)}
      {found && <Modal title="Data sudah ada di server" onClose={() => setFound(null)}><div className="space-y-3 text-sm"><p>Server sudah menyimpan data (mungkin dari pasangan Anda). Pakai data mana?</p><button className="btn-primary w-full" onClick={() => fin(true)}>Pakai data server (disarankan)</button><button className="btn-ghost w-full !text-rose-600" onClick={() => fin(false)}>Timpa server dengan data perangkat ini</button></div></Modal>}
    </section>
  )
}
