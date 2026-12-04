import { gsap } from '../../lib/gsap'
import { useAnimasiKartu } from './bersama'

const W = 400
const H = 300
const TENGAH = [200, 150]
const ZOOM = 4.2
const TENDA = ['#8c5e3e', '#2e5743', '#c49a45', '#1f3d30', '#8c5e3e']
const DAGANGAN = ['#8c5e3e', '#d4ae87', '#9fbd95', '#e0b48c', '#8c5e3e']

/** Satu booth bazar: atap bergaris dengan rumbai, tiang, meja, dagangan. Lebar ±52 unit. */
function Booth({ x, y, i, penjual = false }) {
  const warna = TENDA[i % TENDA.length]
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d="M-22 -8V20M22 -8V20" stroke="#5a4636" strokeWidth="2.4" strokeLinecap="round" />
      {penjual && (
        <g>
          <circle cx="0" cy="-1" r="4.2" fill="#c68a5c" />
          <path d="M-3.8 -2.4Q0 -7 3.8 -2.4Q0 -4.4 -3.8 -2.4Z" fill="#1f1f1f" />
          <rect x="-6" y="3" width="12" height="8" rx="3" fill="#2e5743" />
        </g>
      )}
      <rect x="-25" y="6" width="50" height="14" rx="2" fill="#c89b5e" stroke="#8a6a3e" strokeWidth="1" />
      {[-15, -6, 3, 12].map((dx, k) => (
        <circle key={dx} cx={dx + 2} cy="4" r="3" fill={DAGANGAN[(i + k) % DAGANGAN.length]} />
      ))}
      <rect x="-27" y="-22" width="54" height="13" rx="2" fill={warna} />
      {[-18, -6, 6, 18].map((dx) => (
        <rect key={dx} x={dx - 3} y="-22" width="6" height="13" fill="#ffffff" opacity=".9" />
      ))}
      <path
        d="M-27 -9q3.4 5 6.75 0t6.75 0 6.75 0 6.75 0 6.75 0 6.75 0 6.75 0 6.75 0"
        fill={warna}
      />
    </g>
  )
}

const BOOTH = []
for (let r = 0; r < 5; r++) {
  for (let c = 0; c < 5; c++) {
    BOOTH.push({ x: TENGAH[0] + (c - 2) * 76, y: TENGAH[1] + (r - 2) * 60, i: r * 5 + c, tengah: r === 2 && c === 2 })
  }
}

/** Kartu UMKM: satu booth; saat aktif kamera mundur memperlihatkan deretan booth bazar. */
export default function KartuUMKM({ aktif }) {
  const scope = useAnimasiKartu(aktif, () => {
    gsap.set('.um-kamera', { scale: ZOOM, svgOrigin: `${TENGAH[0]} ${TENGAH[1]}` })
    return gsap
      .timeline({ paused: true })
      .to('.um-kamera', { scale: 1, duration: 1.3, ease: 'power3.inOut', svgOrigin: `${TENGAH[0]} ${TENGAH[1]}` })
      .fromTo('.um-lampu', { opacity: 0.2 }, { opacity: 1, duration: 0.25, stagger: { each: 0.04, repeat: 1, yoyo: true } }, 0.7)
  })

  return (
    <svg ref={scope} viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMid slice" className="size-full" aria-hidden="true">
      <g className="um-kamera">
        <rect width={W} height={H} fill="#ece4d4" />
        {Array.from({ length: 16 }, (_, i) => (
          <path key={i} d={`M0 ${i * 20}H${W}`} stroke="#ddd2bf" strokeWidth="1" />
        ))}
        {/* untaian lampu di tiap baris */}
        {[0, 1, 2, 3, 4].map((r) => {
          const y = TENGAH[1] + (r - 2) * 60 - 30
          return (
            <g key={r}>
              <path d={`M0 ${y}Q100 ${y + 8} 200 ${y}T400 ${y}`} fill="none" stroke="#6b5136" strokeWidth=".8" />
              {Array.from({ length: 13 }, (_, k) => (
                <circle key={k} className="um-lampu" cx={k * 32 + 8} cy={y + 3 + Math.sin((k / 12) * Math.PI * 2) * 2} r="1.8" fill="#d4ae87" />
              ))}
            </g>
          )
        })}
        {BOOTH.map((b) => (
          <Booth key={b.i} x={b.x} y={b.y} i={b.i} penjual={b.tengah} />
        ))}
      </g>
    </svg>
  )
}
