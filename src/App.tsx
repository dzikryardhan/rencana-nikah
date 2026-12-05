import { useEffect, useState } from 'react'
import { Home, PiggyBank, Wallet, Gift, ListChecks, BookHeart, Settings, Heart } from 'lucide-react'
import { Provider, useApp } from './store'
import { cx, hitungCountdown } from './lib'
import Dashboard from './pages/Dashboard'
import Tabungan from './pages/Tabungan'
import Anggaran from './pages/Anggaran'
import Seserahan from './pages/Seserahan'
import Persiapan from './pages/Persiapan'
import PraNikah from './pages/PraNikah'
import Pengaturan from './pages/Pengaturan'

const NAV = [
  { to: '/dashboard', l: 'Beranda', i: Home, c: Dashboard }, { to: '/tabungan', l: 'Tabungan', i: PiggyBank, c: Tabungan }, { to: '/anggaran', l: 'Anggaran', i: Wallet, c: Anggaran },
  { to: '/seserahan', l: 'Seserahan', i: Gift, c: Seserahan }, { to: '/persiapan', l: 'Persiapan', i: ListChecks, c: Persiapan }, { to: '/pra-nikah', l: 'Pra-Nikah', i: BookHeart, c: PraNikah }, { to: '/pengaturan', l: 'Pengaturan', i: Settings, c: Pengaturan },
]
const path = () => '/' + (location.hash.replace(/^#\/?/, '').split('?')[0] || 'dashboard')
function Shell() {
  const [p, setP] = useState(path)
  const { data } = useApp()
  useEffect(() => { const h = () => { setP(path()); window.scrollTo({ top: 0 }) }; window.addEventListener('hashchange', h); return () => window.removeEventListener('hashchange', h) }, [])
  const cur = NAV.find(n => n.to === p) || NAV[0]; const Page = cur.c
  const hn = hitungCountdown(data.profile.weddingDate)
  return (
    <div className="min-h-screen lg:flex">
      <aside className="hidden lg:flex w-64 shrink-0 flex-col gap-1 p-5 sticky top-0 h-screen">
        <div className="flex items-center gap-2.5 px-2 pb-6"><div className="h-10 w-10 rounded-2xl bg-gradient-to-br from-rose-400 to-gold-400 grid place-items-center text-white shadow-glow"><Heart size={20} fill="white" /></div><div><div className="h-display text-lg leading-none">Rencana Kita</div><div className="text-[11px] text-ink/50">Nikah & Rumah Tangga</div></div></div>
        {NAV.map(n => <a key={n.to} href={'#' + n.to.slice(1)} className={cx('flex items-center gap-3 rounded-2xl px-3.5 py-2.5 text-sm font-semibold transition', cur.to === n.to ? 'bg-ink text-white shadow-soft' : 'text-ink/65 hover:bg-white')}><n.i size={18} />{n.l}</a>)}
        {hn !== null && hn > 0 && <div className="mt-auto rounded-3xl bg-gradient-to-br from-rose-500 to-gold-400 p-4 text-white"><div className="text-[11px] uppercase tracking-widest opacity-80">Hari-H</div><div className="h-display text-4xl num">H-{hn}</div></div>}
      </aside>
      <div className="flex-1 min-w-0">
        <header className="lg:hidden sticky top-0 z-30 flex items-center justify-between px-4 py-3 bg-cream/85 backdrop-blur border-b border-black/5"><div className="flex items-center gap-2"><div className="h-8 w-8 rounded-xl bg-gradient-to-br from-rose-400 to-gold-400 grid place-items-center text-white"><Heart size={15} fill="white" /></div><span className="h-display text-lg">Rencana Kita</span></div>{hn !== null && hn > 0 && <span className="badge bg-rose-100 text-rose-700 num">H-{hn}</span>}</header>
        <main className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-5 pb-28 lg:pb-10"><Page key={cur.to} /></main>
      </div>
      <nav className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-white/90 backdrop-blur border-t border-black/5 grid grid-cols-7 px-1 pb-[env(safe-area-inset-bottom)]">
        {NAV.map(n => <a key={n.to} href={'#' + n.to.slice(1)} className={cx('flex flex-col items-center gap-0.5 py-2 text-[10px] font-semibold', cur.to === n.to ? 'text-rose-600' : 'text-ink/45')}><n.i size={19} strokeWidth={cur.to === n.to ? 2.4 : 1.8} />{n.l}</a>)}
      </nav>
    </div>
  )
}
export default function App() { return <Provider><Shell /></Provider> }
