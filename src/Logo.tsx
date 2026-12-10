import { useId } from 'react'
/** Logo OurFuture: dua cincin yang menyatu (kita berdua) + bintang harapan (masa depan). Warna kontras tinggi. */
export default function Logo({ size = 40, className = '' }: { size?: number; className?: string }) {
  const id = useId()
  const ring = (cx: number, c: string, o: number) => <circle cx={cx} cy="38" r="12" fill="none" stroke={c} strokeWidth="5.6" opacity={o} />
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" className={className} role="img" aria-label="OurFuture">
      <defs><linearGradient id={id} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#F26B55" /><stop offset=".55" stopColor="#D2402F" /><stop offset="1" stopColor="#E5922A" /></linearGradient></defs>
      <rect width="64" height="64" rx="18" fill={`url(#${id})`} />
      <g transform="translate(0 1.4)" opacity=".28" fill="#7A1F14">{ring(25, '#7A1F14', 1)}{ring(39, '#7A1F14', 1)}<path d="M32 8.5l2.6 6.4 6.4 2.6-6.4 2.6L32 26.5l-2.6-6.4-6.4-2.6 6.4-2.6z" /></g>
      {ring(25, '#fff', 1)}{ring(39, '#fff', 1)}
      <path d="M32 8.5l2.6 6.4 6.4 2.6-6.4 2.6L32 26.5l-2.6-6.4-6.4-2.6 6.4-2.6z" fill="#fff" />
    </svg>
  )
}

/** Tulisan OurFuture: "Our" tegak, "Future" miring bergradasi (font Fraunces). */
export function Wordmark({ className = '' }: { className?: string }) {
  return (
    <span className={`font-display font-semibold tracking-tight ${className}`}>
      Our<span className="italic pr-[.06em] bg-gradient-to-r from-rose-500 to-gold-400 bg-clip-text text-transparent">Future</span>
    </span>
  )
}
