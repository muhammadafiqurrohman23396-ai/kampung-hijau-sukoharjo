import { useLayoutEffect, useRef, useState } from 'react'
import { gsap, prefersReducedMotion } from '../../lib/gsap'
import { loader as teks } from '../../data/kampung'

/*
  Loader "Sugeng Rawuh".
  Gapura RW 05 (sama dengan lambang di hero) tergambar garis demi garis, lalu warga berjalan
  dan masuk ke dalam gapura. Jalan di bawah gapura terisi sebagai penanda muat.
  Setelah video hero siap, kamera "masuk" menembus lubang gapura: lubang itu membesar
  memenuhi layar dan memperlihatkan hero di baliknya.

  Satuan gambar sama dengan Emblem (0..200 × 0..120): tanah di y=112, lubang gapura x 64..136.
*/

// bidang pandang: lebar (laptop) dan tegak (HP/tablet)
const VB_LEBAR = [-40, -20, 280, 175]
const VB_TEGAK = [30, -40, 140, 240]

// lubang gapura (di bawah lengkung bawah, di antara dua pilar)
const LUBANG = 'M64 112V62Q100 38 136 62V112Z'
// titik tuju kamera saat masuk ke gapura
const TUJU = [100, 88]

const bunting = [
  [78.4, 54.3],
  [89.2, 51.1],
  [100, 50],
  [110.8, 51.1],
  [121.6, 54.3],
]

const GARIS = {
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.6,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  pathLength: 1,
  className: 'ld-garis',
}

/** Gapura RW 05 (bentuk sama dengan Emblem di hero). */
function Gapura() {
  return (
    <g>
      <path d="M50 112V44H64V112" {...GARIS} />
      <path d="M136 112V44H150V112" {...GARIS} />
      <path d="M46 44H68M48 40H66M50 40 57 32 64 40" {...GARIS} />
      <path d="M132 44H154M134 40H152M136 40 143 32 150 40" {...GARIS} />
      <path d="M64 56Q100 30 136 56" {...GARIS} />
      <path d="M64 62Q100 38 136 62" {...GARIS} />
      <path d="M80 26H120V38H80Z" {...GARIS} />
      <path d="M88 38V44M112 38V44" {...GARIS} />
      <text
        x="100"
        y="34.6"
        textAnchor="middle"
        fontSize="7"
        letterSpacing="2.4"
        fill="currentColor"
        className="ld-isi"
        style={{ fontFamily: 'var(--font-display)', fontWeight: 600 }}
      >
        RW 05
      </text>
      <path d="M57 32V14M143 32V14" {...GARIS} />
      <g className="ld-bendera">
        <path d="M57 14H69V18H57Z" fill="var(--color-merah)" className="ld-isi" />
        <path d="M57 18H69V22H57Z" fill="currentColor" className="ld-isi" />
      </g>
      <g className="ld-bendera">
        <path d="M143 14H155V18H143Z" fill="var(--color-merah)" className="ld-isi" />
        <path d="M143 18H155V22H143Z" fill="currentColor" className="ld-isi" />
      </g>
      {bunting.map(([x, y], i) => (
        <path
          key={x}
          d={`M${x - 4} ${y}L${x + 4} ${y}L${x} ${y + 7}Z`}
          fill={i % 2 ? 'currentColor' : 'var(--color-coklat-muda)'}
          className="ld-isi ld-umbul"
        />
      ))}
      <path d="M50 76c-8-1.5-10.5-7.5-8.5-14 6.5 1.5 9.5 7 8.5 14Z" {...GARIS} />
      <path d="M50 94c-7-1-9.5-6.5-7.5-12 5.5 1.3 8.3 6 7.5 12Z" {...GARIS} />
      <path d="M150 70c8-1.5 10.5-7.5 8.5-14-6.5 1.5-9.5 7-8.5 14Z" {...GARIS} />
      <path d="M150 90c7-1 9.5-6.5 7.5-12-5.5 1.3-8.3 6-7.5 12Z" {...GARIS} />
      <path d="M22 112l2-10h12l2 10M30 102c-1-6 1-10 5-12M30 102c-2-5-6-7-10-6" {...GARIS} />
      <path d="M162 112l2-10h12l2 10M170 102c1-6-1-10-5-12M170 102c2-5 6-7 10-6" {...GARIS} />
    </g>
  )
}

/* ---------- warga (garis sederhana, menghadap ke kanan, kaki di titik 0,0) ---------- */

const T = { fill: 'none', stroke: 'currentColor', strokeWidth: 1.3, strokeLinecap: 'round', strokeLinejoin: 'round' }

const Kaki = ({ pinggul, panjang, lambat }) => (
  <>
    <path d={`M0 ${pinggul}V${pinggul + panjang}h1.6`} {...T} className={`ld-kaki ${lambat ? 'ld-lambat' : ''}`} />
    <path d={`M0 ${pinggul}V${pinggul + panjang}h1.6`} {...T} className={`ld-kaki ld-kaki-b ${lambat ? 'ld-lambat' : ''}`} />
  </>
)

/** Bapak berpeci. */
function Bapak() {
  return (
    <g className="ld-ayun">
      <circle cx="0" cy="-23" r="3" {...T} />
      <rect x="-3.2" y="-27.9" width="6.4" height="2.8" rx=".6" fill="currentColor" />
      <path d="M0 -19.8V-10" {...T} />
      <path d="M0 -18.5V-11.8" {...T} className="ld-tangan" />
      <path d="M0 -18.5V-11.8" {...T} className="ld-tangan ld-tangan-b" />
      <Kaki pinggul={-10} panjang={10} />
    </g>
  )
}

/** Ibu berkerudung menggandeng anak (anak berjalan di belakangnya). */
function IbuAnak() {
  return (
    <g>
      <g className="ld-ayun">
        <path d="M-3.4 -20.6C-3.6 -26.4 3.6 -26.4 3.4 -20.6L4.4 -17.4H-4.4Z" {...T} />
        <path d="M-2.2 -17.4L-3.8 -4.5H3.8L2.2 -17.4" {...T} />
        <path d="M0 -16.4L-4.6 -11" {...T} />
        <path d="M0 -16.4V-10.6" {...T} className="ld-tangan" />
        <Kaki pinggul={-4.5} panjang={4.5} />
      </g>
      <g transform="translate(-7.5 0)" className="ld-ayun ld-ayun-b">
        <circle cx="0" cy="-13.4" r="2.2" {...T} />
        <path d="M0 -11.2V-5.6" {...T} />
        <path d="M0 -10.2L2.9 -11" {...T} />
        <Kaki pinggul={-5.6} panjang={5.6} />
      </g>
    </g>
  )
}

/** Simbah bertongkat, jalannya lebih pelan. */
function Simbah() {
  return (
    <g>
      <circle cx="2.4" cy="-20.4" r="2.8" {...T} />
      <path d="M-0.4 -22.4Q2.4 -25.6 5.2 -22.4" {...T} />
      <path d="M1.6 -17.6L0 -9" {...T} />
      <path d="M1.2 -16L3.6 -12.4L6.2 0" {...T} />
      <Kaki pinggul={-9} panjang={9} lambat />
    </g>
  )
}

const WARGA = [
  // ke: posisi di depan gapura, mulai (detik), laju (satuan/detik), kiri: datang dari kanan menghadap kiri
  { id: 'bapak', Isi: Bapak, ke: 94, mulai: 0.3, laju: 52, kiri: false },
  { id: 'ibu', Isi: IbuAnak, ke: 108, mulai: 0.5, laju: 50, kiri: true },
  { id: 'simbah', Isi: Simbah, ke: 99, mulai: 0.8, laju: 44, kiri: false },
]

/**
 * onReveal({ x, y, pxPerSatuan }) dipanggil saat kamera selesai menembus gapura: posisi titik tuju di layar
 * dan ukuran gapura saat itu, supaya gapura di hero bisa melanjutkan gerakan dengan mulus.
 * onDone saat loader selesai dan dilepas.
 */
export default function Loader({ waitFor, onReveal, onDone }) {
  const root = useRef(null)
  const adegan = useRef(null)
  const kanvas = useRef(null)
  const jalanIsi = useRef(null)
  const angka = useRef(null)
  const [tegak] = useState(() => typeof window !== 'undefined' && window.matchMedia('(max-aspect-ratio: 4/5)').matches)
  const vb = tegak ? VB_TEGAK : VB_LEBAR
  const kiriLayar = vb[0]
  const lebarLayar = vb[2]

  useLayoutEffect(() => {
    let batal = false
    const reduce = prefersReducedMotion()

    const ctx = gsap.context(() => {
      const state = { p: 0 }
      const render = () => {
        if (angka.current) angka.current.textContent = String(Math.round(state.p))
        jalanIsi.current?.setAttribute('x2', String(kiriLayar + lebarLayar * (state.p / 100)))
      }
      render()

      if (reduce) {
        gsap.set('.ld-garis', { strokeDashoffset: 0 })
        gsap.set('.ld-warga', { autoAlpha: 0 })
        gsap.to(state, { p: 100, duration: 0.4, onUpdate: render })
        gsap.to(root.current, {
          autoAlpha: 0,
          delay: 0.6,
          duration: 0.4,
          onStart: () => onReveal?.(),
          onComplete: () => onDone?.(),
        })
        return
      }

      // gapura tergambar
      gsap.set('.ld-garis', { strokeDasharray: 1, strokeDashoffset: 1, opacity: 0 })
      gsap.set('.ld-isi', { autoAlpha: 0 })
      const awal = gsap.timeline({ defaults: { ease: 'power2.inOut' } })
      awal
        .fromTo('.ld-tanah', { attr: { x2: kiriLayar } }, { attr: { x2: kiriLayar + lebarLayar }, duration: 1, ease: 'power2.out' }, 0)
        .to('.ld-garis', { opacity: 1, duration: 0.15, stagger: 0.025 }, 0.1)
        .to('.ld-garis', { strokeDashoffset: 0, duration: 1.2, stagger: 0.025 }, 0.1)
        .to('.ld-isi', { autoAlpha: 1, duration: 0.4, stagger: 0.03 }, 0.8)
        .from('.ld-teks > *', { autoAlpha: 0, y: 10, duration: 0.7, stagger: 0.1, ease: 'power2.out' }, 0.3)

      // bendera & umbul-umbul berkibar pelan
      gsap.to('.ld-bendera', { skewY: -6, duration: 0.9, yoyo: true, repeat: -1, ease: 'sine.inOut', transformOrigin: '0% 50%' })
      gsap.to('.ld-umbul', { rotation: 7, duration: 1.1, yoyo: true, repeat: -1, ease: 'sine.inOut', transformOrigin: '50% 0%', stagger: 0.15 })

      // warga berjalan, lalu masuk ke dalam gapura (mengecil & menghilang ke kedalaman)
      let selesaiMasuk = 0
      WARGA.forEach((w) => {
        const el = `.ld-warga-${w.id}`
        const dari = w.kiri ? Math.min(kiriLayar + lebarLayar - 4, 224) : Math.max(kiriLayar + 4, -24)
        const lama = Math.abs(w.ke - dari) / w.laju
        selesaiMasuk = Math.max(selesaiMasuk, w.mulai + lama + 0.8)
        gsap.set(el, { x: dari, y: 112, scale: 1, autoAlpha: 0, transformOrigin: '50% 100%' })
        gsap
          .timeline({ delay: w.mulai })
          .to(el, { autoAlpha: 1, duration: 0.3 }, 0)
          .to(el, { x: w.ke, duration: lama, ease: 'none' }, 0)
          .to(el, { x: (w.ke + TUJU[0] * 2) / 3, y: TUJU[1] + 9, scale: 0.42, duration: 1.1, ease: 'power1.in' }, lama)
          .to(el, { autoAlpha: 0, duration: 0.5, ease: 'power1.in' }, lama + 0.6)
      })

      const isi = gsap.to(state, { p: 85, duration: 3.2, ease: 'power1.inOut', onUpdate: render })
      const tunggu = Promise.race([waitFor ?? Promise.resolve(), new Promise((r) => setTimeout(r, 4200))])
      // kamera baru masuk setelah warga terakhir hampir hilang di balik gapura
      const wargaMasuk = new Promise((r) => setTimeout(r, selesaiMasuk * 1000))

      Promise.all([isi.then(), tunggu, wargaMasuk]).then(() => {
        if (batal) return

        // titik tuju di layar & ukuran 1 satuan gambar (px) sebelum zoom
        const ctm = kanvas.current.getScreenCTM()
        const titik = kanvas.current.createSVGPoint()
        titik.x = TUJU[0]
        titik.y = TUJU[1]
        const { x: fx, y: fy } = titik.matrixTransform(ctm)
        const dasar = ctm.a
        const vw = window.innerWidth
        const vh = window.innerHeight
        // zoom secukupnya sampai lubang gapura menutup seluruh layar (pilar & lengkung tepat di luar layar)
        const zoom =
          1.06 *
          Math.max(
            Math.max(fx, vw - fx) / ((TUJU[0] - 64) * dasar),
            fy / ((TUJU[1] - 62) * dasar),
            (vh - fy) / ((112 - TUJU[1]) * dasar)
          )

        gsap
          .timeline()
          .to(state, { p: 100, duration: 0.45, ease: 'power2.out', onUpdate: render })
          .to('.ld-teks', { autoAlpha: 0, y: 12, duration: 0.4, ease: 'power2.in' }, '+=0.05')
          .to('.ld-gang', { autoAlpha: 0, duration: 0.5 }, '<')
          // kamera menembus gapura: lubang membesar memenuhi layar dan memperlihatkan hero
          .to(adegan.current, { scale: zoom, svgOrigin: `${TUJU[0]} ${TUJU[1]}`, duration: 1.3, ease: 'power2.inOut' }, '<0.1')
          // serah terima ke hero: gapura hero mulai dari posisi & ukuran yang persis sama, lalu mengecil ke tempatnya
          .add(() => {
            onReveal?.({ x: fx, y: fy, pxPerSatuan: dasar * zoom })
            gsap.set(root.current, { autoAlpha: 0 })
            onDone?.()
          })
      })
    }, root)

    return () => {
      batal = true
      ctx.revert()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <div
      ref={root}
      className="fixed inset-0 z-[100] overflow-hidden text-krem"
      role="status"
      aria-live="polite"
      aria-label="Memuat halaman Kampung Hijau Sukoharjo"
    >
      <svg ref={kanvas} viewBox={vb.join(' ')} preserveAspectRatio="xMidYMid meet" className="absolute inset-0 size-full" aria-hidden="true">
        <defs>
          {/* latar dengan lubang berbentuk gapura: hero terlihat di baliknya */}
          <mask id="ld-lubang" maskUnits="userSpaceOnUse" x="-3000" y="-3000" width="6000" height="6000">
            <rect x="-3000" y="-3000" width="6000" height="6000" fill="#fff" />
            <path d={LUBANG} fill="#000" />
          </mask>
          <radialGradient id="ld-cahaya" cx="50%" cy="62%" r="60%">
            <stop offset="0%" stopColor="var(--color-coklat-muda)" stopOpacity=".38" />
            <stop offset="100%" stopColor="var(--color-hijau-malam)" stopOpacity=".05" />
          </radialGradient>
        </defs>

        <g ref={adegan}>
          <rect x="-3000" y="-3000" width="6000" height="6000" fill="var(--color-hijau-malam)" mask="url(#ld-lubang)" />

          {/* cahaya & gang di balik gapura (memberi kesan kedalaman) */}
          <g className="ld-gang">
            <path d={LUBANG} fill="url(#ld-cahaya)" />
            <g fill="none" stroke="currentColor" strokeOpacity=".22" strokeWidth=".8" strokeLinecap="round">
              <path d="M72 112L96 90M128 112L104 90" />
              <path d="M84 101H116M90.5 95.5H109.5M94.5 91.8H105.5" strokeOpacity=".14" />
              <path d="M68 112V84l6-5 6 5v19M132 112V84l-6-5-6 5v19" strokeOpacity=".16" />
            </g>
          </g>

          {/* jalan: garis tanah + isi muat */}
          <line className="ld-tanah" x1={kiriLayar} y1="112" x2={kiriLayar} y2="112" stroke="currentColor" strokeOpacity=".35" strokeWidth="1.2" />
          <line ref={jalanIsi} x1={kiriLayar} y1="112" x2={kiriLayar} y2="112" stroke="var(--color-coklat-muda)" strokeWidth="1.6" strokeLinecap="round" />

          <Gapura />

          {WARGA.map(({ id, Isi, kiri }) => (
            <g key={id} className={`ld-warga ld-warga-${id}`} style={{ opacity: 0 }}>
              <g transform={kiri ? 'scale(-1.2 1.2)' : 'scale(1.2)'}>
                <Isi />
              </g>
            </g>
          ))}
        </g>
      </svg>

      {/* tulisan di bawah gapura */}
      <div className="ld-teks pointer-events-none absolute inset-x-0 bottom-[9%] flex flex-col items-center gap-2 px-4 text-center sm:bottom-[7%]">
        <p className="font-serif text-[1.4rem] italic leading-none text-coklat-muda sm:text-[1.65rem]">{teks.label}</p>
        <p className="flex items-baseline gap-3 font-mono text-[0.72rem] uppercase tracking-[0.18em] text-krem/60">
          {teks.subLabel}
          <span ref={angka} className="min-w-[3ch] text-left text-krem tabular-nums" aria-hidden="true">
            0
          </span>
        </p>
      </div>
    </div>
  )
}
