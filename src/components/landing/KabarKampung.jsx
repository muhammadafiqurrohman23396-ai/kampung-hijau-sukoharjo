import { useLayoutEffect, useRef, useState } from 'react'
import { Link } from 'react-router'
import { gsap, prefersReducedMotion } from '../../lib/gsap'
import { kabar } from '../../data/kampung'

/** Foto kabar: foto khusus → foto cadangan → latar warna sementara. */
function FotoKabar({ item }) {
  const urutan = [item.foto, item.cadangan].filter(Boolean)
  const [ke, setKe] = useState(0)
  const src = urutan[ke]
  if (!src) {
    return (
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_30%_20%,#3d6b55,#142a21)]">
        <svg viewBox="0 0 24 24" className="absolute left-1/2 top-[38%] size-20 -translate-x-1/2 -translate-y-1/2 text-white/25" fill="none" stroke="currentColor" strokeWidth="1.2" aria-hidden="true">
          <path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0V4Z" />
          <path d="M7 6H4v2a3 3 0 0 0 3 3M17 6h3v2a3 3 0 0 1-3 3" />
        </svg>
      </div>
    )
  }
  return (
    <img
      src={src}
      alt=""
      loading="lazy"
      decoding="async"
      onError={() => setKe((k) => k + 1)}
      className="kb-foto absolute inset-0 size-full object-cover transition-transform duration-700 group-hover:scale-105"
    />
  )
}

// posisi kartu (meniru susunan thinkcompany.com): kiri = program, kanan = pencapaian
const POSISI = [
  'mr-auto sm:ml-[2%]',
  'ml-auto sm:mr-[3%]',
  'mr-auto sm:ml-[10%]',
  'ml-auto sm:mr-[16%]',
  'mr-auto sm:ml-[2%]',
  'ml-auto sm:mr-[3%]',
]

/**
 * Kabar Kampung (referensi: bagian "Mixtape" thinkcompany.com).
 * Judul di tengah diam (sticky); enam kartu foto bergantian kiri–kanan lewat di atasnya saat di-scroll.
 * Kartu kiri = Program, kartu kanan = Pencapaian. Tombol "Jelajahi" membuka halaman Kabar Kampung (/kabar).
 */
export default function KabarKampung() {
  const root = useRef(null)

  useLayoutEffect(() => {
    if (prefersReducedMotion()) return
    const ctx = gsap.context(() => {
      // parallax kecil berbeda-beda per kartu (hanya layar lebar; di HP kartu tersusun rapi tanpa saling menimpa)
      if (window.innerWidth >= 640) gsap.utils.toArray('.kb-kartu').forEach((k, i) => {
        const geser = [50, 80, 40, 90, 60, 70][i % 6]
        gsap.fromTo(
          k,
          { y: geser },
          { y: -geser, ease: 'none', scrollTrigger: { trigger: k, start: 'top bottom', end: 'bottom top', scrub: true } }
        )
      })
      gsap.from('.kb-judul > *', {
        y: 30,
        autoAlpha: 0,
        duration: 0.9,
        stagger: 0.1,
        ease: 'power3.out',
        scrollTrigger: { trigger: root.current, start: 'top 70%' },
      })
    }, root)
    return () => ctx.revert()
  }, [])

  return (
    <section id="kabar" ref={root} className="relative bg-white text-hijau" aria-labelledby="kb-judul">
      {/* judul yang diam di tengah layar */}
      <div className="relative z-0 flex items-center justify-center px-4 pb-12 pt-20 sm:sticky sm:top-0 sm:h-svh sm:py-0">
        <div className="kb-judul flex max-w-3xl flex-col items-center text-center">
          <p className="font-mono text-sm uppercase tracking-[0.16em] text-hijau/80 sm:text-base">Kabar Kampung</p>
          <h2 id="kb-judul" className="mt-5 font-serif text-[clamp(2.3rem,5vw,4.4rem)] font-medium leading-[1.06] tracking-[-0.01em]">
            Yang sedang kami kerjakan &amp; raih.
          </h2>
          <Link
            to="/kabar"
            className="mt-8 inline-flex min-h-14 items-center gap-3 rounded-xl bg-hijau px-7 text-base font-semibold text-white transition-[transform,background-color] duration-200 hover:bg-hutan active:scale-[0.98] sm:text-lg"
          >
            Jelajahi
            <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              <path d="M5 12h14M13 6l6 6-6 6" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </Link>
        </div>
      </div>

      {/* enam kartu yang lewat di atas judul */}
      <div className="pointer-events-none relative z-10 px-4 pb-20 sm:-mt-[30svh] sm:px-8 sm:pb-[40svh] lg:px-12">
        <ul className="mx-auto max-w-[1440px]">
          {kabar.map((item, i) => (
            <li
              key={item.judul}
              className={`flex ${i ? 'mt-6 sm:-mt-[15vw]' : ''}`}
            >
              <article
                className={`kb-kartu group pointer-events-auto relative aspect-[3/4] w-[74%] overflow-hidden rounded-[28px] bg-susu shadow-[0_30px_60px_-30px_rgba(20,42,33,.45)] sm:w-[42%] lg:w-[36%] ${POSISI[i]}`}
              >
                <FotoKabar item={item} />
                <span className="absolute left-5 top-5 rounded-md bg-white px-3 py-1 text-sm font-medium text-hijau sm:left-8 sm:top-8 sm:text-base">
                  {item.jenis}
                </span>
                {/* gradasi terang di bawah agar judul terbaca */}
                <div className="absolute inset-x-0 bottom-0 h-[55%] bg-gradient-to-t from-gading via-gading/85 to-transparent" />
                <h3 className="absolute inset-x-5 bottom-5 text-[1.35rem] font-bold leading-[1.12] tracking-[-0.01em] text-hijau sm:inset-x-8 sm:bottom-8 sm:text-[1.9rem] xl:text-[2.3rem]">
                  {item.judul}
                </h3>
              </article>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
