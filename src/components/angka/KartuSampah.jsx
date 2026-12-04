import { useEffect, useRef } from 'react'
import { gsap, prefersReducedMotion } from '../../lib/gsap'

/** Satu panah daur ulang (diputar 0°, 120°, 240° untuk membentuk segitiga). */
function Panah({ sudut }) {
  return (
    <g transform={`rotate(${sudut})`}>
      <path d="M-13 -9.5L4.5 -20" stroke="#ffffff" strokeWidth="6" strokeLinecap="round" />
      <path d="M2 -27L13 -17.5L-1 -14Z" fill="#ffffff" />
    </g>
  )
}

/**
 * Kartu Sampah: tong sampah hijau berlogo daur ulang. Saat aktif tutupnya terbuka sebentar,
 * logo berputar terus, dan daun-daun kecil melayang naik.
 */
export default function KartuSampah({ aktif }) {
  const root = useRef(null)
  const putar = useRef(null)

  useEffect(() => {
    const q = gsap.utils.selector(root)
    if (prefersReducedMotion()) return
    const tl = gsap.timeline()
    if (aktif) {
      tl.to(q('.sp-tutup'), { y: -14, rotation: -14, duration: 0.3, ease: 'power2.out', svgOrigin: '52 48' })
        .to(q('.sp-tutup'), { y: 0, rotation: 0, duration: 0.45, ease: 'bounce.out', svgOrigin: '52 48' })
        .fromTo(
          q('.sp-daun'),
          { y: 0, autoAlpha: 0, rotation: 0 },
          { y: -70, autoAlpha: 1, rotation: 160, duration: 1.4, stagger: 0.18, ease: 'power1.out', transformOrigin: '50% 50%' },
          0.2
        )
        .to(q('.sp-daun'), { autoAlpha: 0, duration: 0.4, stagger: 0.18 }, 1.2)
      putar.current?.kill()
      putar.current = gsap.to(q('.sp-logo'), { rotation: '+=360', duration: 1.6, ease: 'none', repeat: -1, svgOrigin: '120 112' })
    } else {
      putar.current?.kill()
      tl.to(q('.sp-logo'), { rotation: 0, duration: 0.4, ease: 'power2.out', svgOrigin: '120 112' })
        .set(q('.sp-daun'), { autoAlpha: 0 }, 0)
    }
    return () => tl.kill()
  }, [aktif])

  useEffect(() => () => putar.current?.kill(), [])

  return (
    <svg ref={root} viewBox="0 0 240 180" className="size-full" aria-hidden="true">
      <rect width="240" height="180" fill="#e6ece0" />
      <ellipse cx="120" cy="166" rx="56" ry="6" fill="#2e5743" opacity=".12" />

      {/* daun yang melayang */}
      {[96, 120, 144].map((x, i) => (
        <path
          key={x}
          className="sp-daun"
          d={`M${x} 46c-6-2-8-8-5-13 5 1 8 6 5 13Z`}
          fill={i % 2 ? '#9fbd95' : '#4f7a62'}
          style={{ opacity: 0 }}
        />
      ))}

      {/* badan tong */}
      <path d="M74 58H166L158 158Q157 166 149 166H91Q83 166 82 158Z" fill="#3d6b55" />
      <path d="M94 66L98 156M120 66V156M146 66L142 156" stroke="#ffffff" strokeOpacity=".12" strokeWidth="6" strokeLinecap="round" />
      {/* tutup */}
      <g className="sp-tutup">
        <rect x="66" y="44" width="108" height="14" rx="5" fill="#2e5743" />
        <rect x="108" y="36" width="24" height="9" rx="4" fill="#1f3d30" />
      </g>
      {/* logo daur ulang */}
      <g className="sp-logo">
        <g transform="translate(120 112)">
          <circle r="31" fill="#ffffff" opacity=".12" />
          <Panah sudut={0} />
          <Panah sudut={120} />
          <Panah sudut={240} />
        </g>
      </g>
    </svg>
  )
}
