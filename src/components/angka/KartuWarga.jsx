import { useMemo } from 'react'
import { gsap } from '../../lib/gsap'
import { useAnimasiKartu, acak } from './bersama'

const W = 400
const H = 300
const TENGAH = [200, 160]
const ZOOM = 4.2

const BAJU = ['#8c5e3e', '#2e5743', '#c49a45', '#1f3d30', '#f2f2f2', '#9fbd95', '#8c5e3e', '#5e3f2b', '#3d6b55']
const KULIT = ['#c68a5c', '#a86f45', '#d9a074', '#8d5a36']

/** Satu warga dilihat dari depan: kepala, badan berbaju, dua kaki. Tinggi ±16 unit. */
function Orang({ x, y, baju, kulit, s = 1 }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M-1.6 1.5L-1.9 6.5M1.6 1.5L1.9 6.5" stroke="#2b2b2b" strokeWidth="1.5" strokeLinecap="round" />
      <rect x="-3.6" y="-6.5" width="7.2" height="8.6" rx="3" fill={baju} />
      <circle cx="0" cy="-9.8" r="3.2" fill={kulit} />
      <path d="M-3.2 -10.6Q0 -14.4 3.2 -10.6Q0 -12 -3.2 -10.6Z" fill="#1f1f1f" />
    </g>
  )
}

/**
 * Kartu Warga: tiga warga di tengah lapangan; saat aktif kamera "drone" naik & mundur
 * sehingga terlihat lapangan penuh warga.
 */
export default function KartuWarga({ aktif }) {
  const kerumunan = useMemo(() => {
    const r = acak(2300)
    const hasil = []
    let coba = 0
    while (hasil.length < 190 && coba < 4000) {
      coba++
      const x = 24 + r() * (W - 48)
      const y = 36 + r() * (H - 60)
      // area tengah dikosongkan supaya di awal hanya terlihat tiga orang
      if (x > 146 && x < 254 && y > 114 && y < 206) continue
      if (hasil.some((o) => Math.abs(o.x - x) < 9 && Math.abs(o.y - y) < 11)) continue
      hasil.push({ x, y, baju: BAJU[(r() * BAJU.length) | 0], kulit: KULIT[(r() * KULIT.length) | 0] })
    }
    return hasil.sort((a, b) => a.y - b.y)
  }, [])

  const scope = useAnimasiKartu(aktif, () => {
    gsap.set('.wg-kamera', { scale: ZOOM, svgOrigin: `${TENGAH[0]} ${TENGAH[1]}` })
    return gsap
      .timeline({ paused: true })
      .to('.wg-kamera', { scale: 1, duration: 1.3, ease: 'power3.inOut', svgOrigin: `${TENGAH[0]} ${TENGAH[1]}` })
      .fromTo('.wg-bayang', { opacity: 0 }, { opacity: 1, duration: 0.6 }, 0.6)
      .fromTo('.wg-tangan', { rotation: 0 }, { rotation: -60, duration: 0.25, yoyo: true, repeat: 3, transformOrigin: 'left bottom' }, 0.1)
  })

  return (
    <svg ref={scope} viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMid slice" className="size-full" aria-hidden="true">
      <g className="wg-kamera">
        {/* lapangan rumput bergaris */}
        <rect width={W} height={H} fill="#8fad8f" />
        {Array.from({ length: 10 }, (_, i) => (
          <rect key={i} x={i * 40} y="0" width="20" height={H} fill="#9fbd95" />
        ))}
        <rect x="16" y="16" width={W - 32} height={H - 32} fill="none" stroke="#ffffff" strokeOpacity=".75" strokeWidth="2.5" />
        <path d={`M${W / 2} 16V${H - 16}`} stroke="#ffffff" strokeOpacity=".75" strokeWidth="2.5" />
        <circle cx={W / 2} cy={H / 2} r="38" fill="none" stroke="#ffffff" strokeOpacity=".75" strokeWidth="2.5" />

        {/* kerumunan */}
        <g className="wg-bayang">
          {kerumunan.map((o, i) => (
            <Orang key={i} {...o} />
          ))}
        </g>

        {/* tiga warga di tengah */}
        <Orang x={186} y={164} baju="#2e5743" kulit="#c68a5c" />
        <g transform="translate(200 158)">
          <Orang x={0} y={0} baju="#8c5e3e" kulit="#a86f45" />
          {/* lambaian tangan */}
          <path className="wg-tangan" d="M3 -4L7 -9" stroke="#a86f45" strokeWidth="1.6" strokeLinecap="round" />
        </g>
        <Orang x={214} y={165} baju="#c49a45" kulit="#d9a074" />
      </g>
    </svg>
  )
}
