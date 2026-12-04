import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { gsap, SplitText, prefersReducedMotion } from '../../lib/gsap'
import { hero } from '../../data/kampung'
import Emblem from '../brand/Emblem'

/** Urutan file video yang dicoba. Di HP coba versi 9:16 dulu, lalu jatuh ke versi desktop. */
function daftarVideo() {
  const hp = window.matchMedia('(max-width: 767px)').matches
  return hp ? [hero.video.mobile, hero.video.desktop] : [hero.video.desktop]
}

/**
 * Hero video montase kegiatan warga (layout ala forumcases).
 * - onReady: dipanggil saat video bisa diputar (atau gagal/tidak ada) → loader boleh selesai
 * - mulai: true saat tirai loader mulai naik → animasi masuk berjalan
 */
export default function Hero({ onReady, mulai, asalGapura }) {
  const root = useRef(null)
  const video = useRef(null)
  const judul = useRef(null)
  const [src, setSrc] = useState(null)
  const [videoGagal, setVideoGagal] = useState(false)
  const antrian = useRef([])
  const sudahSiap = useRef(false)

  const siap = () => {
    if (sudahSiap.current) return
    sudahSiap.current = true
    onReady?.()
  }

  // pilih sumber video (tanpa autoplay bila pengguna minta animasi dikurangi)
  useEffect(() => {
    if (prefersReducedMotion()) {
      setVideoGagal(true)
      siap()
      return
    }
    antrian.current = daftarVideo()
    setSrc(antrian.current.shift())
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const gagalMemuat = () => {
    const berikut = antrian.current.shift()
    if (berikut) setSrc(berikut)
    else {
      setVideoGagal(true)
      siap()
    }
  }

  // sembunyikan isi hero sebelum loader selesai
  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      gsap.set(['.hero-sub'], { autoAlpha: 0 })
      gsap.set('.emblem-stroke', { strokeDasharray: 1, strokeDashoffset: 1 })
      gsap.set('.emblem-fill', { autoAlpha: 0 })
      gsap.set(judul.current, { autoAlpha: 0 })
    }, root)
    return () => ctx.revert()
  }, [])

  // animasi masuk
  useLayoutEffect(() => {
    if (!mulai) return
    const reduce = prefersReducedMotion()
    let split
    const ctx = gsap.context(() => {
      if (reduce) {
        gsap.set(['.hero-sub', '.emblem-fill', judul.current], { autoAlpha: 1 })
        gsap.set('.emblem-stroke', { strokeDashoffset: 0 })
        return
      }
      split = SplitText.create(judul.current, { type: 'lines,chars', mask: 'lines' })
      gsap.set(judul.current, { autoAlpha: 1 })

      const tl = gsap
        .timeline({ defaults: { ease: 'power3.out' } })
        .fromTo('.hero-media', { scale: 1.14 }, { scale: 1, duration: 2.6, ease: 'power2.out' }, 0)

      if (asalGapura) {
        // lanjutan dari loader: gapura mulai dari ukuran & posisi saat kamera menembusnya,
        // lalu mengecil dan mendarat di tempatnya. Tulisan baru keluar setelah gapura mendarat.
        const gapura = root.current.querySelector('.hero-gapura')
        const kotak = gapura.getBoundingClientRect()
        const k = kotak.width / 200 // px per satuan gambar gapura
        const asal = { x: 100 * k, y: 88 * k } // titik tuju yang sama dengan loader
        gsap.set('.emblem-stroke', { strokeDashoffset: 0 })
        gsap.set('.emblem-fill', { autoAlpha: 1 })
        gsap.set(gapura, { transformOrigin: `${asal.x}px ${asal.y}px` })
        tl.fromTo(
          gapura,
          {
            x: asalGapura.x - (kotak.left + asal.x),
            y: asalGapura.y - (kotak.top + asal.y),
            scale: asalGapura.pxPerSatuan / k,
          },
          { x: 0, y: 0, scale: 1, duration: 1.7, ease: 'power3.inOut' },
          0
        )
          .from(split.chars, { yPercent: 110, duration: 0.9, stagger: 0.025 }, 1.45)
          .fromTo('.hero-sub', { autoAlpha: 0, y: 18 }, { autoAlpha: 1, y: 0, duration: 0.9 }, 2)
      } else {
        tl.to('.emblem-stroke', { strokeDashoffset: 0, duration: 1.4, stagger: 0.03, ease: 'power2.inOut' }, 0.3)
          .to('.emblem-fill', { autoAlpha: 1, duration: 0.5, stagger: 0.04 }, 1.1)
          .from(split.chars, { yPercent: 110, duration: 0.9, stagger: 0.025 }, 0.7)
          .fromTo('.hero-sub', { autoAlpha: 0, y: 18 }, { autoAlpha: 1, y: 0, duration: 0.9 }, 1.3)
      }
    }, root)
    return () => {
      ctx.revert()
      split?.revert()
    }
  }, [mulai, asalGapura])

  return (
    <section
      id="top"
      ref={root}
      className="relative isolate flex h-[100svh] min-h-[600px] flex-col overflow-hidden bg-ink"
      aria-labelledby="hero-judul"
    >
      {/* media latar */}
      <div className="hero-media absolute inset-0 -z-10">
        {/* cadangan bila video belum ada / gagal: poster + gradasi hangat */}
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{
            backgroundImage: `url(${hero.video.poster}), radial-gradient(ellipse at 30% 70%, rgba(140,94,62,.55), transparent 60%), radial-gradient(ellipse at 80% 20%, rgba(185,200,177,.18), transparent 55%)`,
          }}
        />
        {!videoGagal && src && (
          <video
            ref={video}
            key={src}
            className="absolute inset-0 size-full object-cover"
            src={src}
            poster={hero.video.poster}
            autoPlay
            muted
            loop
            playsInline
            preload="auto"
            aria-hidden="true"
            onCanPlay={siap}
            onError={gagalMemuat}
          />
        )}
        {/* lapisan gelap agar teks terbaca */}
        <div className="absolute inset-0 bg-black/45" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(0,0,0,.35),transparent_70%)]" />
        <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-ink to-transparent" />
      </div>


      <div className="flex flex-1 flex-col items-center justify-center px-4 pb-10 pt-24 text-center sm:px-8 lg:pt-[100px]">
        <Emblem className="hero-gapura w-36 text-krem sm:w-44 lg:w-52" />

        <h1
          id="hero-judul"
          ref={judul}
          className="mt-6 font-display text-[clamp(2.4rem,7.2vw,5.6rem)] font-semibold uppercase leading-[1.12] tracking-[0.16em] text-krem sm:tracking-[0.2em]"
        >
          {hero.judul.map((baris) => (
            <span key={baris} className="block">
              {baris}
            </span>
          ))}
        </h1>

        <p className="hero-sub mt-5 max-w-[34rem] text-[clamp(1.05rem,1.9vw,1.6rem)] font-light leading-relaxed text-krem/90 sm:max-w-3xl">
          {hero.subjudul}
        </p>
      </div>
    </section>
  )
}
