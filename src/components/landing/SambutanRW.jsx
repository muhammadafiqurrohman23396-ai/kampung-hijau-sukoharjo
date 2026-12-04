import { useLayoutEffect, useRef } from 'react'
import { gsap, SplitText, prefersReducedMotion } from '../../lib/gsap'
import { sambutan } from '../../data/kampung'

/** Tanda tangan tulisan tangan (dianimasikan "ditulis" saat terlihat). */
function TandaTangan({ className = '' }) {
  return (
    <svg viewBox="0 0 190 80" className={className} aria-hidden="true">
      <path
        className="sb-ttd"
        pathLength="1"
        d="M8 52C20 20 34 14 30 40 27 58 18 62 22 46 28 26 52 22 48 44 46 56 40 56 44 44 50 30 62 34 60 46 58 56 66 52 72 40 76 32 80 36 78 46 76 56 86 50 92 40 96 34 100 38 98 48 96 60 106 50 112 38 118 26 124 30 120 48 116 66 104 72 110 56 116 42 140 34 162 28"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        className="sb-ttd"
        pathLength="1"
        d="M36 66C80 59 130 57 178 50"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
    </svg>
  )
}

/**
 * Sambutan Ketua RW (referensi: harvard.edu/president).
 * Kiri: foto besar setengah layar. Kanan: panel terang dengan judul serif besar,
 * kutipan, dan tanda tangan (pengganti tombol "More about").
 */
export default function SambutanRW() {
  const root = useRef(null)
  const judul = useRef(null)

  useLayoutEffect(() => {
    if (prefersReducedMotion()) return
    let split
    const ctx = gsap.context(() => {
      split = SplitText.create(judul.current, { type: 'lines', mask: 'lines' })
      gsap.set('.sb-ttd', { strokeDasharray: 1, strokeDashoffset: 1 })

      gsap
        .timeline({ scrollTrigger: { trigger: root.current, start: 'top 70%' } })
        .fromTo(
          '.sb-foto',
          { clipPath: 'inset(0% 100% 0% 0%)' },
          { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.3, ease: 'power4.inOut' }
        )
        .fromTo('.sb-img', { scale: 1.2 }, { scale: 1, duration: 1.8, ease: 'power3.out' }, 0)
        .from(split.lines, { yPercent: 105, duration: 1, stagger: 0.1, ease: 'power3.out' }, 0.5)
        .from('.sb-kutipan', { y: 20, autoAlpha: 0, duration: 0.9, ease: 'power3.out' }, 0.9)
        .to('.sb-ttd', { strokeDashoffset: 0, duration: 1.4, stagger: 0.45, ease: 'power1.inOut' }, 1.2)
        .from('.sb-nama', { y: 12, autoAlpha: 0, duration: 0.7, ease: 'power3.out' }, 1.6)
    }, root)
    return () => {
      ctx.revert()
      split?.revert()
    }
  }, [])

  return (
    <section
      id="profil"
      ref={root}
      className="grid scroll-mt-4 bg-susu text-ink lg:min-h-[min(92svh,820px)] lg:grid-cols-2"
      aria-labelledby="sb-judul"
    >
      {/* foto */}
      <div className="sb-foto relative h-[min(72svh,560px)] overflow-hidden bg-ink-3 lg:h-auto">
        <img
          src={sambutan.foto}
          alt={sambutan.fotoAlt}
          width="1031"
          height="1280"
          loading="lazy"
          decoding="async"
          className="sb-img absolute inset-0 size-full object-cover object-[50%_25%]"
        />
      </div>

      {/* teks */}
      <div className="flex flex-col justify-center px-6 py-14 sm:px-12 sm:py-20 lg:px-[clamp(3rem,6vw,7rem)] lg:py-24">
        <h2
          id="sb-judul"
          ref={judul}
          className="max-w-[12ch] font-serif text-[clamp(2.3rem,4.2vw,4rem)] font-medium leading-[1.02] tracking-[-0.01em] text-ink"
        >
          {sambutan.judul}
        </h2>

        <blockquote className="sb-kutipan mt-8 max-w-[30rem] text-[1.0625rem] leading-[1.65] text-ink/85 sm:text-lg">
          “{sambutan.kutipan}”
        </blockquote>

        {/* tanda tangan (pengganti tombol "More about") */}
        <div className="mt-10 flex flex-col items-start gap-2 sm:flex-row sm:items-center sm:gap-5">
          <TandaTangan className="w-40 shrink-0 text-ink sm:w-44" />
          <div className="sb-nama">
            <p className="text-base font-semibold text-ink">{sambutan.nama}</p>
            <p className="mt-0.5 text-sm text-ink/70">{sambutan.jabatan}</p>
          </div>
        </div>
      </div>
    </section>
  )
}
