import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { gsap, SplitText, prefersReducedMotion } from '../../lib/gsap'
import { nilaiKampung } from '../../data/kampung'

const DURASI = 5 // detik per nilai

/** Siluet tanaman gang yang samar di latar (pengganti siluet pohon Overlake). */
function SiluetTanaman({ className = '' }) {
  const daun = (x, y, r, s = 1) => (
    <path
      key={`${x}-${y}-${r}`}
      d="M0 0C18-34 62-40 96 0 62 40 18 34 0 0Z"
      transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}
    />
  )
  return (
    <svg viewBox="0 0 900 420" className={className} fill="currentColor" aria-hidden="true">
      {/* rumpun kiri */}
      {daun(60, 300, -70, 1.6)}
      {daun(70, 300, -110, 1.4)}
      {daun(66, 300, -40, 1.2)}
      {daun(66, 300, -140, 1.1)}
      <path d="M40 330h60l-8 90H48Z" />
      {/* rumpun tengah */}
      {daun(300, 250, -80, 2)}
      {daun(305, 250, -120, 1.7)}
      {daun(300, 250, -50, 1.5)}
      {daun(300, 250, -150, 1.3)}
      {daun(300, 250, -25, 1.1)}
      <path d="M262 290h80l-10 130h-60Z" />
      {/* rumpun kanan */}
      {daun(560, 320, -75, 1.4)}
      {daun(565, 320, -115, 1.2)}
      {daun(560, 320, -45, 1)}
      <path d="M535 345h55l-7 75h-41Z" />
      {daun(760, 300, -95, 1.5)}
      {daun(760, 300, -60, 1.2)}
      {daun(760, 300, -130, 1.2)}
      <path d="M735 330h55l-7 90h-41Z" />
    </svg>
  )
}

/**
 * Foto + video berulang (tanpa suara). Hanya slide aktif yang diputar,
 * selalu mulai dari awal saat gilirannya tiba, dan berhenti bila bagian tidak terlihat.
 */
function Media({ item, aktif, terlihat, bolehVideo }) {
  const video = useRef(null)
  const [videoGagal, setVideoGagal] = useState(false)

  // giliran baru → putar ulang dari detik ke-0
  useEffect(() => {
    const v = video.current
    if (v && aktif) v.currentTime = 0
  }, [aktif])

  useEffect(() => {
    const v = video.current
    if (!v) return
    if (aktif && terlihat) v.play().catch(() => {})
    else v.pause()
  }, [aktif, terlihat])

  return (
    <>
      <img src={item.foto} alt="" decoding="async" className="absolute inset-0 size-full object-cover" />
      {bolehVideo && !videoGagal && (
        <video
          ref={video}
          className="absolute inset-0 size-full object-cover"
          src={item.video}
          poster={item.foto}
          muted
          loop
          playsInline
          preload="metadata"
          aria-hidden="true"
          onError={() => setVideoGagal(true)}
        />
      )}
    </>
  )
}

/**
 * Nilai Kampung (referensi: hero overlake.org).
 * Ukuran & susunan disamakan dengan hero overlake.org: kalimat serif Besley 70 px menumpuk ke atas video 864 x 600 px.
 * Geser otomatis tiap 5 detik; penanda di kiri bawah bisa diklik.
 * Berhenti hanya saat bagian tidak terlihat di layar.
 */
export default function NilaiKampung() {
  const root = useRef(null)
  const tween = useRef(null)
  const reduce = useRef(false)
  const pertama = useRef(true)
  const [aktif, setAktif] = useState(0)
  const [terlihat, setTerlihat] = useState(false)
  const [bolehVideo, setBolehVideo] = useState(true)
  const n = nilaiKampung.length

  // pantau apakah bagian terlihat + animasi masuk pertama kali
  useLayoutEffect(() => {
    reduce.current = prefersReducedMotion()
    setBolehVideo(!reduce.current)
    const io = new IntersectionObserver(([e]) => setTerlihat(e.isIntersecting), { threshold: 0.35 })
    io.observe(root.current)

    const ctx = gsap.context(() => {
      if (reduce.current) return
      gsap.from('.nk-masuk', {
        y: 30,
        autoAlpha: 0,
        duration: 1,
        stagger: 0.12,
        ease: 'power3.out',
        scrollTrigger: { trigger: root.current, start: 'top 70%' },
      })
      gsap.from('.nk-foto', {
        clipPath: 'inset(8% 0% 8% 30% round 20px)',
        duration: 1.4,
        ease: 'power3.out',
        scrollTrigger: { trigger: root.current, start: 'top 70%' },
      })
    }, root)
    return () => {
      io.disconnect()
      ctx.revert()
    }
  }, [])

  // pergantian nilai: teks naik per baris, foto memudar + zoom halus, garis penanda berjalan
  useLayoutEffect(() => {
    const q = gsap.utils.selector(root)
    const teks = q('.nk-teks')
    const slides = q('.nk-slide')
    let split

    teks.forEach((el, i) => gsap.set(el, { autoAlpha: i === aktif ? 1 : 0 }))
    slides.forEach((el, i) => {
      if (i === aktif) {
        gsap.set(el, { zIndex: 2 })
        if (reduce.current || pertama.current) gsap.set(el, { autoAlpha: 1, scale: 1 })
        else
          gsap.fromTo(
            el,
            { autoAlpha: 0, scale: 1.08 },
            { autoAlpha: 1, scale: 1, duration: 1.3, ease: 'power2.out', overwrite: true }
          )
      } else {
        gsap.set(el, { zIndex: 1 })
        gsap.to(el, { autoAlpha: 0, duration: reduce.current ? 0 : 0.5, delay: reduce.current ? 0 : 0.4, overwrite: true })
      }
    })

    if (!reduce.current && !pertama.current) {
      split = SplitText.create(teks[aktif], { type: 'lines', mask: 'lines' })
      gsap.from(split.lines, {
        yPercent: 105,
        duration: 0.9,
        stagger: 0.09,
        ease: 'power3.out',
        onComplete: () => {
          split?.revert()
          split = null
        },
      })
    }
    pertama.current = false

    if (!reduce.current) {
      // pewaktu tak terlihat: pindah ke nilai berikutnya tiap DURASI detik
      tween.current = gsap.to({ p: 0 }, {
        p: 1,
        duration: DURASI,
        ease: 'none',
        paused: true,
        onComplete: () => setAktif((a) => (a + 1) % n),
      })
    }

    return () => {
      tween.current?.kill()
      tween.current = null
      split?.revert()
    }
  }, [aktif, n])

  // jalan terus selama bagian terlihat (berhenti hanya saat bagian keluar layar)
  useEffect(() => {
    const t = tween.current
    if (!t) return
    if (terlihat) t.play()
    else t.pause()
  }, [terlihat, aktif])

  return (
    <section
      ref={root}
      className="relative overflow-hidden bg-hutan-tua text-krem"
      aria-roledescription="carousel"
      aria-labelledby="nk-judul"
    >
      <h2 id="nk-judul" className="sr-only">
        Nilai Kampung
      </h2>

      <SiluetTanaman className="pointer-events-none absolute -bottom-6 -left-10 w-[110%] text-black/[0.13] sm:w-[80%] lg:w-[58%]" />

      {/*
        Ukuran mengikuti overlake.org (diukur di layar 1536 px):
        wadah 1368 px (isi 1320 px), video 864 x 600 px sudut 20 px menempel kanan,
        label 19 px, kalimat 70 px / 79 px Besley, lebar teks 864 px (menumpuk ke atas video),
        penanda 32 x 6 px sejajar sisi bawah video.
      */}
      <div className="relative mx-auto max-w-[1368px] px-4 py-14 sm:px-6 lg:py-[60px]">
        <div className="relative flex flex-col lg:block lg:h-[600px]">
          {/* foto / video kanan */}
          <div className="nk-foto relative order-2 mt-8 aspect-[4/3] overflow-hidden rounded-[20px] bg-black/20 lg:absolute lg:right-0 lg:top-0 lg:mt-0 lg:aspect-auto lg:h-[600px] lg:w-[65.45%]">
            {nilaiKampung.map((item, i) => (
              <div
                key={item.kata}
                className="nk-slide absolute inset-0"
                style={{ opacity: i === 0 ? 1 : 0 }}
                aria-hidden={i !== aktif}
              >
                <Media item={item} aktif={i === aktif} terlihat={terlihat} bolehVideo={bolehVideo} />
              </div>
            ))}
            {/* gelap ke kiri seperti Overlake (hitam ke transparan, 30%) */}
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-black to-transparent opacity-30" />
          </div>

          {/* teks: lebar 864 px dari kiri, menumpuk sampai ke atas video */}
          <div className="relative z-10 order-1 lg:w-[65.45%] lg:pt-[109px]">
            <p className="nk-masuk font-besley text-[1.1875rem] font-medium leading-[1.36] tracking-[-0.01em] text-[#b9d3bf]">
              Di Kampung Hijau, kami menjunjung
            </p>
            <div className="nk-masuk mt-3 grid" aria-live="polite">
              {nilaiKampung.map((item, i) => (
                <p
                  key={item.kata}
                  className="nk-teks font-besley text-[clamp(2.4rem,4.56vw,4.375rem)] font-medium leading-[1.13] tracking-[-0.02em] text-white [grid-area:1/1]"
                  style={{ opacity: i === 0 ? 1 : 0 }}
                  aria-hidden={i !== aktif}
                >
                  {item.kata}. {item.kalimat}
                </p>
              ))}
            </div>
          </div>

          {/* penanda slide: 32 x 6 px, jarak 8 px, sejajar sisi bawah video */}
          <div className="nk-masuk order-3 mt-6 flex gap-2 lg:absolute lg:bottom-0 lg:left-0 lg:mt-0" role="group" aria-label="Pilih nilai">
            {nilaiKampung.map((item, i) => (
              <button
                key={item.kata}
                type="button"
                onClick={() => setAktif(i)}
                aria-label={`Tampilkan nilai ${item.kata}`}
                aria-current={i === aktif ? 'true' : undefined}
                className="group -my-3 py-3 lg:my-0 lg:py-0"
              >
                <span
                  className={`block h-1.5 w-8 rounded-full transition-colors duration-300 ${
                    i === aktif ? 'bg-coklat-muda' : 'bg-white/25 group-hover:bg-white/45'
                  }`}
                />
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
