/** Logo OurFuture: dua cincin dengan berlian dan pasangan pengantin (ikon persegi, logo utuh). */
export default function Logo({ size = 40, className = '' }: { size?: number; className?: string }) {
  return <img src="./icon-192.png" width={size} height={size} alt="OurFuture" className={`rounded-[22%] object-cover ${className}`} />
}

/** Logo lengkap (ikon + tulisan), utuh tanpa terpotong. */
export function LogoFull({ className = '' }: { className?: string }) {
  return <img src="./logo-full.jpg" alt="OurFuture" width={1020} height={750} className={`h-auto ${className}`} />
}

/** Tulisan OurFuture: "Our" tegak, "Future" miring bergradasi (font Fraunces). */
export function Wordmark({ className = '' }: { className?: string }) {
  return (
    <span className={`font-display font-semibold tracking-tight ${className}`}>
      Our<span className="italic pr-[.06em] bg-gradient-to-r from-rose-500 to-gold-400 bg-clip-text text-transparent">Future</span>
    </span>
  )
}
