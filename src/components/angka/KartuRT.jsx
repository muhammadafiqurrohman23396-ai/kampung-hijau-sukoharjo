import { useEffect, useLayoutEffect, useRef } from 'react'
import { geoOrthographic, geoPath, geoGraticule10 } from 'd3-geo'
import { feature } from 'topojson-client'
import dunia from 'world-atlas/land-110m.json'
import jawaDetail from '../../data/jawa-detail.json'
import { gsap, prefersReducedMotion } from '../../lib/gsap'

const DARATAN = feature(dunia, dunia.objects.land)
const GARIS = geoGraticule10()
// Balai Kota Surabaya (lintang −7,2576°, bujur 112,7479°), ±4 km dari garis pantai
const SURABAYA = [112.7479, -7.2576]
const W = 240
const H = 180
const SKALA_AWAL = 74
const SKALA_JAWA = 9000
const MADURA = [113.05, -7.08]
const JATIM = [112.45, -7.55]
const SKALA_KOTA = 40000

/** Posisi 8 pin RT di peta jalan (koordinat dalam kotak 240×180). */
const PIN_RT = [
  [103, 54],
  [140, 47],
  [178, 58],
  [196, 96],
  [171, 121],
  [134, 126],
  [99, 108],
  [121, 84],
]

/** Pin bergaya Google Maps: tetesan merah dengan titik gelap di tengah, ujung bawah = lokasi. */
function PinMerah({ skala = 1 }) {
  return (
    <g transform={`scale(${skala})`}>
      <path d="M0 0C-1.6-4-6-7-6-11.5a6 6 0 1 1 12 0C6-7 1.6-4 0 0Z" fill="#8c5e3e" stroke="#5e3f2b" strokeWidth=".9" />
      <circle cx="0" cy="-11.5" r="2.2" fill="#f6f4ee" />
    </g>
  )
}

/** Teks label peta dengan pinggiran putih (seperti label Google Maps). */
function Label({ x, y, children, warna = '#2e3a33', ukuran = 6.2, tebal = 600, miring = false, rotasi = 0, anchor = 'start' }) {
  return (
    <text
      x={x}
      y={y}
      fontSize={ukuran}
      fontWeight={tebal}
      fill={warna}
      stroke="#ffffff"
      strokeWidth="2"
      paintOrder="stroke"
      textAnchor={anchor}
      transform={rotasi ? `rotate(${rotasi} ${x} ${y})` : undefined}
      style={{ fontFamily: 'var(--font-sans)', fontStyle: miring ? 'italic' : 'normal' }}
    >
      {children}
    </text>
  )
}

/** Peta jalan bergaya Google Maps di sekitar RW 05 (fiktif, digambar sendiri). */
function PetaJalan() {
  const blok = []
  for (let x = 4; x < W; x += 22) for (let y = 4; y < H; y += 18) blok.push([x, y])
  return (
    <g>
      <rect width={W} height={H} fill="#f6f4ee" />
      {/* blok bangunan */}
      {blok.map(([x, y]) => (
        <rect key={`${x}-${y}`} x={x} y={y} width="16" height="12" rx="1.5" fill="#eeece5" />
      ))}
      {/* taman */}
      <rect x="150" y="70" width="34" height="24" rx="3" fill="#dde5d6" />
      <path d="M156 86c3-6 6-6 9 0M168 84c2-4 5-4 7 0" stroke="#8fad8f" strokeWidth="1.4" fill="none" />
      {/* Kali Mas */}
      <path d="M-10 18C30 30 46 80 30 120S40 170 60 196" stroke="#cfdcd2" strokeWidth="13" fill="none" />
      {/* jalan kecil & gang */}
      <g stroke="#ffffff" strokeLinecap="round" fill="none">
        <path d="M60 40H236M60 95H236M95 10V150M150 10V150M60 128H200" strokeWidth="6" />
        <path d="M120 40V150M175 40V128M60 68H236M95 112H200" strokeWidth="3" />
      </g>
      {/* jalan raya (kuning) */}
      <path d="M0 150H240" stroke="#d4ae87" strokeWidth="11" />
      <path d="M0 150H240" stroke="#efe0cc" strokeWidth="8.5" />
      <path d="M210 0V180" stroke="#d4ae87" strokeWidth="9" />
      <path d="M210 0V180" stroke="#efe0cc" strokeWidth="6.5" />

      {/* batas RW 05 */}
      <path
        className="rt-batas"
        d="M84 32H202V138H84Z"
        fill="#8c5e3e"
        fillOpacity=".05"
        stroke="#8c5e3e"
        strokeWidth="1.3"
        strokeDasharray="4 3"
        pathLength="1"
      />

      <Label x={32} y={70} warna="#5f8a72" miring rotasi={-70} ukuran={6}>
        Kali Mas
      </Label>
      <Label x={14} y={147} ukuran={5.6}>
        Jl. Raya Sukoharjo
      </Label>
      <Label x={167} y={102} warna="#2e5743" ukuran={5.2} anchor="middle">
        Taman RW 05
      </Label>
      <Label x={143} y={28} warna="#8c5e3e" ukuran={6.4} tebal={700} anchor="middle">
        Kampung Hijau · RW 05
      </Label>

      {/* 8 pin RT */}
      {PIN_RT.map(([x, y], i) => (
        // posisi di grup luar; grup dalam (.rt-pin-rt) yang dianimasikan jatuh
        <g key={i} transform={`translate(${x} ${y})`}>
          <g className="rt-pin-rt">
            <PinMerah skala={0.85} />
            <Label x={x > 185 ? -6 : 6} y={-6} ukuran={5.6} tebal={700} anchor={x > 185 ? 'end' : 'start'}>
              {`RT 0${i + 1}`}
            </Label>
          </g>
        </g>
      ))}
    </g>
  )
}

/**
 * Kartu RT: globe bumi berputar pelan → berputar & zoom ke Surabaya (pin tepat di koordinatnya)
 * → zoom lagi menjadi peta jalan bergaya Google Maps dengan 8 pin RT.
 */
export default function KartuRT({ aktif }) {
  const root = useRef(null)
  const lautRef = useRef(null)
  const garisRef = useRef(null)
  const daratRef = useRef(null)
  const jawaRef = useRef(null)
  const pinRef = useRef(null)
  const maduraRef = useRef(null)
  const jatimRef = useRef(null)
  const state = useRef({ lon: -20, lat: -12, k: SKALA_AWAL })
  const berputar = useRef(true)
  const proyeksi = useRef(geoOrthographic().translate([W / 2, H / 2]).clipAngle(90))

  const gambar = () => {
    const s = state.current
    const p = proyeksi.current.scale(s.k).rotate([s.lon, s.lat])
    const path = geoPath(p)
    lautRef.current?.setAttribute('r', s.k.toFixed(1))
    garisRef.current?.setAttribute('d', path(GARIS) ?? '')
    daratRef.current?.setAttribute('d', path(DARATAN) ?? '')
    // daratan versi kasar memudar saat zoom; garis pantai detail Jawa-Madura yang dipakai
    daratRef.current?.setAttribute('opacity', Math.max(0, Math.min(1, 1 - (s.k - 300) / 900)).toFixed(3))
    const taruh = (el, lokasi) => {
      const t = p(lokasi)
      if (el && t) el.setAttribute('transform', `translate(${t[0].toFixed(2)} ${t[1].toFixed(2)})`)
    }
    taruh(maduraRef.current, MADURA)
    taruh(jatimRef.current, JATIM)
    jawaRef.current?.setAttribute('d', path(jawaDetail) ?? '')
    // pin selalu di titik Surabaya hasil proyeksi (bukan sekadar tengah kotak)
    const titik = p(SURABAYA)
    if (titik && pinRef.current) pinRef.current.setAttribute('transform', `translate(${titik[0].toFixed(2)} ${titik[1].toFixed(2)})`)
  }

  useLayoutEffect(() => {
    gambar()
    if (prefersReducedMotion()) return
    const putar = () => {
      if (!berputar.current) return
      state.current.lon -= 0.25
      gambar()
    }
    gsap.ticker.add(putar)
    return () => gsap.ticker.remove(putar)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    const s = state.current
    const q = gsap.utils.selector(root)
    const cepat = prefersReducedMotion()
    const tl = gsap.timeline()

    if (aktif) {
      berputar.current = false
      const selisih = ((-SURABAYA[0] - s.lon) % 360 + 540) % 360 - 180
      gsap.set(q('.rt-peta-zoom'), { scale: 0.16, svgOrigin: `${W / 2} ${H / 2}` })
      gsap.set(q('.rt-batas'), { strokeDashoffset: 1, strokeDasharray: '1 1' })
      gsap.set(q('.rt-pin-rt'), { autoAlpha: 0, y: -14 })

      tl
        // 1. putar ke Surabaya
        .to(s, { lon: s.lon + selisih, lat: -SURABAYA[1], duration: 0.8, ease: 'power2.inOut', onUpdate: gambar })
        // 2. zoom ke Jawa Timur, pin muncul tepat di Surabaya
        .to(s, { k: SKALA_JAWA, duration: 0.75, ease: 'power3.inOut', onUpdate: gambar }, '-=0.1')
        // pin "jatuh" tepat ke titik Surabaya (tanpa scale, supaya ujung pin tidak bergeser)
        .fromTo(q('.rt-pin'), { y: -14, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.5, ease: 'bounce.out' }, '-=0.2')
        .fromTo(q('.rt-kota'), { autoAlpha: 0, y: 4 }, { autoAlpha: 1, y: 0, duration: 0.3, stagger: 0.08 }, '<0.1')
        // 3. zoom lagi seperti peta: globe membesar, peta jalan masuk dari kecil
        .to(s, { k: SKALA_KOTA, duration: 0.9, ease: 'power2.in', onUpdate: gambar }, '+=0.9')
        .to(q('.rt-peta'), { autoAlpha: 1, duration: 0.45 }, '-=0.45')
        .to(q('.rt-peta-zoom'), { scale: 1, duration: 0.9, ease: 'power3.out', svgOrigin: `${W / 2} ${H / 2}` }, '<')
        .to([q('.rt-pin'), q('.rt-kota')], { autoAlpha: 0, duration: 0.25 }, '<0.2')
        // 4. batas RW tergambar, 8 pin RT jatuh satu per satu
        .to(q('.rt-batas'), { strokeDashoffset: 0, duration: 0.6, ease: 'power1.inOut' }, '-=0.35')
        .to(q('.rt-batas'), { strokeDasharray: '0.03 0.02', duration: 0.01 })
        .to(q('.rt-pin-rt'), { autoAlpha: 1, y: 0, duration: 0.45, stagger: 0.08, ease: 'bounce.out' }, '-=0.45')
    } else {
      tl.to([q('.rt-peta'), q('.rt-pin'), q('.rt-kota')], { autoAlpha: 0, duration: 0.25 })
        .to(s, { k: SKALA_AWAL, lat: -12, duration: 0.7, ease: 'power2.out', onUpdate: gambar })
        .add(() => (berputar.current = true))
    }
    if (cepat) tl.progress(1)
    return () => tl.kill()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [aktif])

  return (
    <svg ref={root} viewBox={`0 0 ${W} ${H}`} className="size-full" aria-hidden="true">
      <defs>
        <radialGradient id="rt-laut" cx="40%" cy="35%" r="70%">
          <stop offset="0%" stopColor="#dde5d6" />
          <stop offset="100%" stopColor="#b9c8b1" />
        </radialGradient>
      </defs>
      <rect width={W} height={H} fill="#eef2ea" />
      <circle ref={lautRef} cx={W / 2} cy={H / 2} r={SKALA_AWAL} fill="url(#rt-laut)" />
      <path ref={garisRef} fill="none" stroke="#2e5743" strokeOpacity=".12" strokeWidth=".6" />
      <path ref={daratRef} fill="#2e5743" />
      {/* garis pantai Jawa Timur & Madura yang lebih detail */}
      <path ref={jawaRef} fill="#2e5743" stroke="#142a21" strokeWidth=".5" />

      {/* pin Surabaya: ujung bawah pin = koordinat Surabaya */}
      <g ref={pinRef}>
        <g className="rt-pin" style={{ opacity: 0 }}>
          <circle r="7" fill="#8c5e3e" opacity=".25" />
          <PinMerah skala={1.25} />
          {/* titik persis lokasi */}
          <circle r="1.9" fill="#8c5e3e" stroke="#ffffff" strokeWidth="1" />
        </g>
        <g className="rt-kota" style={{ opacity: 0 }}>
          <rect x="-50" y="3" width="44" height="13" rx="6.5" fill="#ffffff" />
          <text x="-28" y="12" textAnchor="middle" fontSize="7" fontWeight="700" fill="#2e5743" style={{ fontFamily: 'var(--font-sans)' }}>
            Surabaya
          </text>
        </g>
      </g>
      {/* nama wilayah di sekitar Surabaya */}
      <g ref={maduraRef}>
        <text className="rt-kota" textAnchor="middle" fontSize="7.5" fontWeight="600" fill="#ffffff" fillOpacity=".85" style={{ fontFamily: 'var(--font-sans)', opacity: 0, letterSpacing: '.08em' }}>
          Madura
        </text>
      </g>
      <g ref={jatimRef}>
        <text className="rt-kota" textAnchor="middle" fontSize="7.5" fontWeight="600" fill="#ffffff" fillOpacity=".85" style={{ fontFamily: 'var(--font-sans)', opacity: 0, letterSpacing: '.08em' }}>
          Jawa Timur
        </text>
      </g>

      {/* peta jalan (zoom terakhir) */}
      <g className="rt-peta" style={{ opacity: 0 }}>
        <g className="rt-peta-zoom">
          <PetaJalan />
        </g>
      </g>
    </svg>
  )
}
