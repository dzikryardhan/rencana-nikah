import { useEffect, useState } from 'react'
import { useApp } from '../store'

const bisa = () => 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window
const bytes = (s: string) => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0))
const api = async (method: string, body?: unknown) => {
  const r = await fetch('/api/push', { method, headers: { 'x-pin': localStorage.getItem('rencana_nikah_pin') || '', 'content-type': 'application/json' }, body: body ? JSON.stringify(body) : undefined })
  if (!r.ok) throw new Error('Server pengingat menolak. Cek Sinkron Berdua di Pengaturan.')
  return r.json()
}

export default function Pengingat() {
  const { sync } = useApp()
  const [on, setOn] = useState(false); const [busy, setBusy] = useState(false); const [err, setErr] = useState('')
  useEffect(() => { if (bisa()) navigator.serviceWorker.getRegistration().then(r => r?.pushManager.getSubscription()).then(s => setOn(!!s)).catch(() => {}) }, [])
  const toggle = async () => {
    setBusy(true); setErr('')
    try {
      // izin diminta paling awal: iOS hanya mengizinkan langsung dari ketukan tombol
      if (!on && (await Notification.requestPermission()) !== 'granted') throw new Error('Izin notifikasi ditolak. Aktifkan lewat pengaturan notifikasi HP/browser.')
      await navigator.serviceWorker.register('/sw.js')
      const reg = await navigator.serviceWorker.ready
      const lama = await reg.pushManager.getSubscription()
      if (on) { if (lama) { await api('DELETE', { endpoint: lama.endpoint }); await lama.unsubscribe() } setOn(false) }
      else {
        const { key } = await api('GET')
        const s = lama || (await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: bytes(key) }))
        await api('POST', { endpoint: s.endpoint }); setOn(true)
      }
    } catch (e: any) { setErr(e.message || 'Gagal mengatur pengingat.') }
    setBusy(false)
  }
  return (
    <section className="card space-y-2">
      <h2 className="h-display text-xl">⏰ Pengingat Rekap 20.00 WIB</h2>
      {!bisa() ? <p className="text-sm text-ink/60">Browser ini belum mendukung notifikasi. Di iPhone: buka di Safari → Bagikan → Tambah ke Layar Utama, lalu buka dari ikon OurFuture.</p>
        : !sync.on ? <p className="text-sm text-ink/60">Aktifkan <a className="font-semibold underline" href="#pengaturan">Sinkron Berdua</a> dulu agar pengingat bisa dikirim.</p>
          : <><p className="text-sm text-ink/60">{on ? 'Aktif di perangkat ini. Notifikasi muncul setiap malam.' : 'Nyalakan di HP masing-masing.'}</p><button className={on ? 'btn-ghost' : 'btn-primary'} disabled={busy} onClick={toggle}>{busy ? '…' : on ? 'Matikan pengingat' : 'Nyalakan pengingat'}</button></>}
      {err && <p role="alert" className="text-sm text-rose-600">{err}</p>}
    </section>
  )
}
