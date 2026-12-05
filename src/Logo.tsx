import { useId } from 'react'
/** Logo OurFuture: dua cincin yang menyatu (kita berdua) + bintang harapan (masa depan). */
export default function Logo({ size = 40, className = '' }: { size?: number; className?: string }) {
  const id = useId()
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" className={className} role="img" aria-label="OurFuture">
      <defs><linearGradient id={id} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#E08F7F" /><stop offset=".55" stopColor="#CF705E" /><stop offset="1" stopColor="#D9B25B" /></linearGradient></defs>
      <rect width="64" height="64" rx="18" fill={`url(#${id})`} />
      <circle cx="25" cy="38" r="12" fill="none" stroke="#fff" strokeWidth="4.5" opacity=".95" />
      <circle cx="39" cy="38" r="12" fill="none" stroke="#fff" strokeWidth="4.5" opacity=".95" />
      <path d="M32 8.5l2.6 6.4 6.4 2.6-6.4 2.6L32 26.5l-2.6-6.4-6.4-2.6 6.4-2.6z" fill="#fff" />
    </svg>
  )
}
