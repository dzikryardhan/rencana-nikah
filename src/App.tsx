import { useEffect, useState } from 'react'
import { Home, HandCoins, Wallet, Gift, ListChecks, BookHeart, Settings, Heart, CalendarRange, Handshake, FileText, Menu, Banknote } from 'lucide-react'
import { Provider, useApp } from './store'
import { cx, hitungCountdown } from './lib'
import { APP_NAME, APP_TAGLINE } from './brand'
import Dashboard from './pages/Dashboard'
import Tabungan from './pages/Tabungan'
import Anggaran from './pages/Anggaran'
import Seserahan from './pages/Seserahan'
import Persiapan from './pages/Persiapan'
import PraNikah from './pages/PraNikah'
import Pengaturan from './pages/Pengaturan'
import Timeline from './pages/Timeline'
import VendorPage from './pages/Vendor'
import Dokumen from './pages/Dokumen'
import Keuangan from './pages/Keuangan'

const NAV = [
  { to: '/dashboard', l: 'Beranda', i: Home, c: Dashboard }, { to: '/timeline', l: 'Timeline', i: CalendarRange, c: Timeline }, { to: '/persiapan', l: 'Tugas', i: ListChecks, c: Persiapan },
  { to: '/tabungan', l: 'Tabungan', i: HandCoins, c: Tabungan }, { to: '/keuangan', l: 'Keuangan', i: Banknote, c: Keuangan }, { to: '/anggaran', l: 'Anggaran', i: Wallet, c: Anggaran }, { to: '/vendor', l: 'Vendor', i: Handshake, c: VendorPage },
  { to: '/seserahan', l: 'Seserahan', i: Gift, c: Seserahan }, { to: '/dokumen', l: 'Dokumen', i: FileText, c: Dokumen }, { to: '/pra-nikah', l: 'Pra-Nikah', i: BookHeart, c: PraNikah }, { to: '/pengaturan', l: 'Pengaturan', i: Settings, c: Pengaturan },
]
const BOTTOM = ['/dashboard', '/timeline', '/persiapan', '/tabungan']
const path = () => '/' + (location.hash.replace(/^#\/?/, '').split('?')[0] || 'dashboard')
function Shell() {
  const [p, setP] = useState(path); const [menu, setMenu] = useState(false)
  const { data } = useApp()
  useEffect(() => { const h = () => { setP(path()); setMenu(false); window.scrollTo({ top: 0 }) }; window.addEventListener('hashchange', h); return () => window.removeEventListener('hashchange', h) }, [])
  const cur = NAV.find(n => n.to === p) || NAV[0]; const Page = cur.c
  const hn = hitungCountdown(data.profile.weddingDate)
  const logo = (s: string) => <div className={cx(s, 'rounded-2xl bg-gradient-to-br from-rose-400 to-gold-400 grid place-items-center text-white shadow-glow')}><Heart size={s.includes('10') ? 20 : 15} fill="white" /></div>
  return (
    <div className="min-h-screen lg:flex">
      <aside className="hidden lg:flex w-64 shrink-0 flex-col gap-1 p-5 sticky top-0 h-screen overflow-y-auto">
        <div className="flex items-center gap-2.5 px-2 pb-5">{logo('h-10 w-10')}<div><div className="h-display text-xl leading-none">{APP_NAME}</div><div className="text-[11px] text-ink/50">{APP_TAGLINE}</div></div></div>
        {NAV.map(n => <a key={n.to} href={'#' + n.to.slice(1)} className={cx('flex items-center gap-3 rounded-2xl px-3.5 py-2.5 text-sm font-semibold transition', cur.to === n.to ? 'bg-ink text-white shadow-soft' : 'text-ink/65 hover:bg-white')}><n.i size={18} />{n.l}</a>)}
        {hn !== null && hn > 0 && <div className="mt-auto rounded-3xl bg-gradient-to-br from-rose-500 to-gold-400 p-4 text-white"><div className="text-[11px] uppercase tracking-widest opacity-80">Hari-H</div><div className="h-display text-4xl num">H-{hn}</div></div>}
      </aside>
      <div className="flex-1 min-w-0">
        <header className="lg:hidden sticky top-0 z-30 flex items-center justify-between px-4 py-3 bg-cream/85 backdrop-blur border-b border-black/5"><div className="flex items-center gap-2">{logo('h-8 w-8')}<span className="h-display text-lg">{APP_NAME}</span></div>{hn !== null && hn > 0 && <span className="badge bg-rose-100 text-rose-700 num">H-{hn}</span>}</header>
        <main className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-5 pb-28 lg:pb-10"><Page key={cur.to} /></main>
      </div>
      {menu && <div className="lg:hidden fixed inset-0 z-40 bg-ink/30 backdrop-blur-sm" onClick={() => setMenu(false)}><div className="absolute bottom-20 inset-x-3 bg-cream rounded-3xl shadow-2xl p-3 grid grid-cols-3 gap-2" onClick={e => e.stopPropagation()}>{NAV.filter(n => !BOTTOM.includes(n.to)).map(n => <a key={n.to} href={'#' + n.to.slice(1)} className={cx('flex flex-col items-center gap-1 rounded-2xl py-3 text-xs font-semibold', cur.to === n.to ? 'bg-ink text-white' : 'bg-white text-ink/70')}><n.i size={20} />{n.l}</a>)}</div></div>}
      <nav className="lg:hidden fixed bottom-0 inset-x-0 z-50 bg-white/95 backdrop-blur border-t border-black/5 grid grid-cols-5 px-1 pb-[env(safe-area-inset-bottom)]">
        {NAV.filter(n => BOTTOM.includes(n.to)).map(n => <a key={n.to} href={'#' + n.to.slice(1)} className={cx('flex flex-col items-center gap-0.5 py-2 text-[10px] font-semibold', cur.to === n.to ? 'text-rose-600' : 'text-ink/45')}><n.i size={20} strokeWidth={cur.to === n.to ? 2.4 : 1.8} />{n.l}</a>)}
        <button onClick={() => setMenu(m => !m)} className={cx('flex flex-col items-center gap-0.5 py-2 text-[10px] font-semibold', menu || !BOTTOM.includes(cur.to) ? 'text-rose-600' : 'text-ink/45')}><Menu size={20} />Lainnya</button>
      </nav>
    </div>
  )
}
export default function App() { return <Provider><Shell /></Provider> }
