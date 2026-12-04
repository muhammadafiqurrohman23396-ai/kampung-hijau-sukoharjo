import { gsap } from '../../lib/gsap'
import { useAnimasiKartu } from './bersama'

/**
 * Kartu KK: lembar Kartu Keluarga kosong (ilustrasi, tanpa data) mengintip setengah dari map,
 * saat aktif ditarik keluar penuh.
 */
export default function KartuKK({ aktif }) {
  const scope = useAnimasiKartu(aktif, () => {
    // awal: lembar KK baru keluar setengah dari map
    gsap.set('.kk-kertas', { y: 58, rotation: -3, transformOrigin: '50% 50%' })
    gsap.set('.kk-kilau', { x: -260 })
    return gsap
      .timeline({ paused: true, defaults: { ease: 'power3.inOut' } })
      .to('.kk-kertas', { y: -4, rotation: 0, scale: 1.02, duration: 0.9 })
      .to('.kk-map', { y: 70, duration: 0.8 }, 0.1)
      .fromTo('.kk-kilau', { x: -260 }, { x: 260, duration: 0.8, ease: 'power2.inOut' }, 0.55)
  })

  const baris = Array.from({ length: 5 }, (_, i) => 92 + i * 11)
  const kolom = [50, 92, 122, 150, 176]

  return (
    <svg ref={scope} viewBox="0 0 240 180" className="size-full" aria-hidden="true">
      <rect width="240" height="180" fill="#efe9dc" />
      {/* bagian belakang map */}
      <path d="M34 70h52l8-10h112v120H34Z" fill="#c9a46b" />

      {/* lembar KK */}
      <g className="kk-kertas">
        <rect x="30" y="20" width="180" height="140" rx="4" fill="#ffffff" stroke="#d6d0c2" />
        <rect x="30" y="20" width="180" height="22" rx="4" fill="#2e5743" />
        <text x="120" y="35" textAnchor="middle" fontSize="9" fontWeight="700" fill="#ffffff" style={{ fontFamily: 'var(--font-display)', letterSpacing: '.18em' }}>
          KARTU KELUARGA
        </text>
        <text x="120" y="54" textAnchor="middle" fontSize="6" fill="#4a5a50" style={{ fontFamily: 'var(--font-sans)' }}>
          No. .......................................
        </text>
        {/* kolom isian kosong */}
        {['Nama Kepala Keluarga', 'Alamat', 'RT / RW'].map((t, i) => (
          <g key={t}>
            <text x="38" y={66 + i * 8} fontSize="4.6" fill="#59675e" style={{ fontFamily: 'var(--font-sans)' }}>
              {t}
            </text>
            <path d={`M92 ${65 + i * 8}H200`} stroke="#c9d1cb" strokeWidth=".8" strokeDasharray="1.5 1.5" />
          </g>
        ))}
        {/* tabel anggota keluarga (kosong) */}
        <rect x="38" y="88" width="164" height="58" fill="none" stroke="#a9bba3" strokeWidth=".8" />
        <rect x="38" y="88" width="164" height="7" fill="#e3ece6" />
        {baris.map((y) => (
          <path key={y} d={`M38 ${y + 3}H202`} stroke="#c9d1cb" strokeWidth=".6" />
        ))}
        {kolom.map((x) => (
          <path key={x} d={`M${x} 88V146`} stroke="#c9d1cb" strokeWidth=".6" />
        ))}
        <path d="M150 154h44M46 154h44" stroke="#c9d1cb" strokeWidth=".6" />
        {/* kilau saat ditarik */}
        <clipPath id="kk-klip">
          <rect x="30" y="20" width="180" height="140" rx="4" />
        </clipPath>
        <g clipPath="url(#kk-klip)">
          <rect className="kk-kilau" x="80" y="0" width="30" height="200" fill="#ffffff" opacity=".55" transform="skewX(-20)" />
        </g>
      </g>

      {/* bagian depan map (menutupi setengah bawah) */}
      <g className="kk-map">
        <path d="M24 100h192l-8 80H32Z" fill="#d9b67c" />
        <path d="M24 100h192" stroke="#b8925a" strokeWidth="2" />
        <rect x="100" y="120" width="40" height="10" rx="3" fill="#b8925a" opacity=".6" />
      </g>
    </svg>
  )
}
