/**
 * Line-art gapura kampung (setara emblem kereta kuda di forumcases).
 * Setiap path memakai pathLength=1 agar bisa dianimasikan "tergambar" oleh GSAP
 * lewat kelas .emblem-stroke.
 */
const bunting = [
  [78.4, 54.3],
  [89.2, 51.1],
  [100, 50],
  [110.8, 51.1],
  [121.6, 54.3],
]

export default function Emblem({ className = '' }) {
  const s = {
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.6,
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
    pathLength: 1,
    className: 'emblem-stroke',
  }
  return (
    <svg viewBox="0 0 200 120" className={className} aria-hidden="true">
      {/* tanah */}
      <path d="M8 112H192" {...s} strokeWidth="2.2" />
      {/* pilar kiri & kanan */}
      <path d="M50 112V44H64V112" {...s} />
      <path d="M136 112V44H150V112" {...s} />
      <path d="M46 44H68M48 40H66M50 40 57 32 64 40" {...s} />
      <path d="M132 44H154M134 40H152M136 40 143 32 150 40" {...s} />
      {/* lengkung gapura */}
      <path d="M64 56Q100 30 136 56" {...s} />
      <path d="M64 62Q100 38 136 62" {...s} />
      {/* papan nama */}
      <path d="M80 26H120V38H80Z" {...s} />
      <path d="M88 38V44M112 38V44" {...s} />
      <text
        x="100"
        y="34.6"
        textAnchor="middle"
        fontSize="7"
        letterSpacing="2.4"
        fill="currentColor"
        className="emblem-fill"
        style={{ fontFamily: 'var(--font-display)', fontWeight: 600 }}
      >
        RW 05
      </text>
      {/* tiang & bendera merah-putih */}
      <path d="M57 32V14M143 32V14" {...s} />
      <path d="M57 14H69V18H57Z" fill="var(--color-merah)" className="emblem-fill" />
      <path d="M57 18H69V22H57Z" fill="currentColor" className="emblem-fill" />
      <path d="M143 14H155V18H143Z" fill="var(--color-merah)" className="emblem-fill" />
      <path d="M143 18H155V22H143Z" fill="currentColor" className="emblem-fill" />
      {/* umbul-umbul segitiga */}
      {bunting.map(([x, y], i) => (
        <path
          key={x}
          d={`M${x - 4} ${y}L${x + 4} ${y}L${x} ${y + 7}Z`}
          fill={i % 2 ? 'currentColor' : 'var(--color-merah)'}
          className="emblem-fill"
        />
      ))}
      {/* daun merambat di pilar */}
      <path d="M50 76c-8-1.5-10.5-7.5-8.5-14 6.5 1.5 9.5 7 8.5 14Z" {...s} />
      <path d="M50 94c-7-1-9.5-6.5-7.5-12 5.5 1.3 8.3 6 7.5 12Z" {...s} />
      <path d="M150 70c8-1.5 10.5-7.5 8.5-14-6.5 1.5-9.5 7-8.5 14Z" {...s} />
      <path d="M150 90c7-1 9.5-6.5 7.5-12-5.5 1.3-8.3 6-7.5 12Z" {...s} />
      {/* pot tanaman */}
      <path d="M22 112l2-10h12l2 10M30 102c-1-6 1-10 5-12M30 102c-2-5-6-7-10-6" {...s} />
      <path d="M162 112l2-10h12l2 10M170 102c1-6-1-10-5-12M170 102c2-5 6-7 10-6" {...s} />
    </svg>
  )
}
