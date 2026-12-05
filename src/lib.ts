export const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4)
export const rp = (n: number) => 'Rp ' + Math.round(n || 0).toLocaleString('id-ID')
export const rpShort = (n: number) => { const a = Math.abs(n); const s = a >= 1e9 ? (a / 1e9).toFixed(1).replace('.0', '') + ' M' : a >= 1e6 ? (a / 1e6).toFixed(1).replace('.0', '') + ' jt' : a >= 1e3 ? Math.round(a / 1e3) + ' rb' : String(a); return (n < 0 ? '-' : '') + 'Rp ' + s }
export const todayStr = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}` }
const parse = (s: string) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d) }
/** selisih hari: positif = masa depan */
export const hitungCountdown = (target?: string) => { if (!target) return null; const t = parse(target); const n = parse(todayStr()); return Math.round((t.getTime() - n.getTime()) / 864e5) }
const BULAN = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember']
const HARI = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu']
export const tgl = (s?: string, opt: { hari?: boolean; short?: boolean } = {}) => { if (!s) return '-'; const d = parse(s); const b = opt.short ? BULAN[d.getMonth()].slice(0, 3) : BULAN[d.getMonth()]; return `${opt.hari ? HARI[d.getDay()] + ', ' : ''}${d.getDate()} ${b} ${d.getFullYear()}` }
export const safeUrl = (u?: string) => { if (!u) return ''; const t = u.trim(); return /^https?:\/\//i.test(t) ? t : '' }
export const ytId = (u?: string) => { const m = (u || '').match(/(?:youtu\.be\/|v=|embed\/|shorts\/)([\w-]{11})/); return m ? m[1] : '' }
export const pct = (a: number, b: number) => (b > 0 ? Math.min(100, Math.round((a / b) * 100)) : 0)
export const cx = (...c: (string | false | undefined | null)[]) => c.filter(Boolean).join(' ')
export const addDays = (n: number) => { const d = new Date(); d.setDate(d.getDate() + n); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}` }
/** rekomendasi nabung per bulan/minggu */
export const rekomendasi = (sisa: number, deadline: string) => { const h = hitungCountdown(deadline); if (h === null || h <= 0 || sisa <= 0) return null; return { bulan: sisa / Math.max(1, h / 30.44), minggu: sisa / Math.max(1, h / 7) } }
export const kompresFoto = (file: File, max = 640, q = 0.8): Promise<string> => new Promise((res, rej) => { const r = new FileReader(); r.onerror = () => rej(new Error('Gagal membaca file')); r.onload = () => { const img = new Image(); img.onerror = () => rej(new Error('File bukan gambar valid')); img.onload = () => { const k = Math.min(1, max / Math.max(img.width, img.height)); const c = document.createElement('canvas'); c.width = Math.round(img.width * k); c.height = Math.round(img.height * k); c.getContext('2d')!.drawImage(img, 0, 0, c.width, c.height); res(c.toDataURL('image/jpeg', q)) }; img.src = r.result as string }; r.readAsDataURL(file) })
import type { SavingsPlan, SavingsTransaction } from './types'
/** saldo = saldo awal (currentAmount) + setor − tarik */
export const planSaldo = (p: SavingsPlan, tx: SavingsTransaction[]) => p.currentAmount + tx.filter(t => t.planId === p.id).reduce((a, t) => a + (t.type === 'setor' ? t.amount : -t.amount), 0)
export const KAT_TABUNGAN: Record<string, { label: string; emoji: string }> = { pernikahan: { label: 'Pernikahan', emoji: '💍' }, rumah: { label: 'Rumah', emoji: '🏡' }, darurat_keluarga: { label: 'Darurat Keluarga', emoji: '🛟' }, perabotan: { label: 'Perabotan', emoji: '🛋️' }, honeymoon: { label: 'Honeymoon', emoji: '🌴' }, umroh: { label: 'Umroh', emoji: '🕋' }, anak: { label: 'Anak', emoji: '🍼' }, lainnya: { label: 'Lainnya', emoji: '✨' } }
export const katInfo = (k: string) => KAT_TABUNGAN[k] || { label: k, emoji: '🎯' }

const digits = (p?: string) => { let d = (p || '').replace(/\D/g, ''); if (d.startsWith('0')) d = '62' + d.slice(1); else if (d.startsWith('8')) d = '62' + d; return d.length >= 9 ? d : '' }
export const waLink = (p?: string) => (digits(p) ? `https://wa.me/${digits(p)}` : '')
export const telLink = (p?: string) => (digits(p) ? `tel:+${digits(p)}` : '')

import type { AssetTx } from './types'
/** posisi aset (emas gram / USD): rata-rata harga beli, modal sisa, nilai sekarang, untung/rugi */
export const posisi = (tx: AssetTx[], now: number) => {
  const b = tx.filter(t => t.type === 'beli'), qb = b.reduce((a, t) => a + t.qty, 0), cost = b.reduce((a, t) => a + t.qty * t.price, 0)
  const qty = qb - tx.filter(t => t.type === 'jual').reduce((a, t) => a + t.qty, 0), avg = qb > 0 ? cost / qb : 0
  const modal = qty * avg, nilai = qty * now
  return { qty: Math.max(0, qty), avg, modal, nilai, pl: now > 0 ? nilai - modal : 0, plPct: now > 0 && modal > 0 ? ((nilai - modal) / modal) * 100 : 0, totalBeli: cost }
}
export const gram = (n: number) => n.toLocaleString('id-ID', { maximumFractionDigits: 4 }) + ' gr'
export const usd = (n: number) => 'US$ ' + n.toLocaleString('en-US', { maximumFractionDigits: 2 })
export const bulanIni = () => todayStr().slice(0, 7)
export const bulanLalu = () => { const [y, m] = todayStr().split('-').map(Number); const d = new Date(y, m - 2, 1); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}` }
