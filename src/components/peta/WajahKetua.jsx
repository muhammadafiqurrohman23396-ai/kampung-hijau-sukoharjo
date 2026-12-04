import { useState } from 'react'

/**
 * Ilustrasi wajah ketua RT (pengganti foto). Setiap ketua punya ciri sendiri:
 * rambut, peci, jilbab, kacamata, kumis, jenggot, uban.
 * Ganti dengan foto asli nanti cukup lewat properti `foto` di data.
 */

export const CIRI_KETUA = {
  'RT 01': { kulit: '#c68a5c', rambut: 'peci', kumis: true, baju: '#2e5743', latar: '#e3efe6', usia: 'tua' },
  'RT 02': { kulit: '#d9a074', rambut: 'jilbab', jilbab: '#3d6b55', baju: '#3d6b55', latar: '#f2ead8' },
  'RT 03': { kulit: '#b9794d', rambut: 'pendek', kacamata: true, baju: '#1f3d30', latar: '#e6ece0' },
  'RT 04': { kulit: '#a86f45', rambut: 'uban', kumis: true, baju: '#8a5a2b', latar: '#f3e8dc', usia: 'tua' },
  'RT 05': { kulit: '#d9a074', rambut: 'jilbab', jilbab: '#5e3f2b', baju: '#5e3f2b', latar: '#f3ece2' },
  'RT 06': { kulit: '#c68a5c', rambut: 'jabrik', baju: '#8c5e3e', latar: '#f6efe6' },
  'RT 07': { kulit: '#8d5a36', rambut: 'peci', jenggot: true, baju: '#ffffff', latar: '#eef2ea' },
  'RT 08': { kulit: '#d9a074', rambut: 'jilbab', jilbab: '#d8c39a', baju: '#c49a45', latar: '#f3eee2', kacamata: true },
}

const TINTA = '#2b2622'

export default function WajahKetua({ rt, foto, className = '' }) {
  const [fotoGagal, setFotoGagal] = useState(false)
  // foto asli dipakai bila filenya ada; kalau belum ada, tampil ilustrasi
  if (foto && !fotoGagal) {
    return (
      <img src={foto} alt="" onError={() => setFotoGagal(true)} className={`object-cover object-top ${className}`} />
    )
  }
  const c = CIRI_KETUA[rt] ?? CIRI_KETUA['RT 01']
  const gelap = 'rgba(0,0,0,.12)'
  const idKlip = `klip-${rt.replace(/\s/g, '')}`

  return (
    <svg viewBox="0 0 80 80" className={className} aria-hidden="true">
      <defs>
        <clipPath id={idKlip}>
          <circle cx="40" cy="40" r="40" />
        </clipPath>
      </defs>
      <g clipPath={`url(#${idKlip})`}>
        <rect width="80" height="80" fill={c.latar} />

        {c.rambut === 'jilbab' ? (
          <>
            {/* jilbab menutupi kepala & bahu */}
            <path d="M12 82C12 62 20 50 24 38C22 20 30 9 40 9S58 20 56 38C60 50 68 62 68 82Z" fill={c.jilbab} />
            <path d="M24 40C30 54 50 54 56 40" fill="none" stroke={gelap} strokeWidth="2" />
          </>
        ) : (
          <>
            {/* baju, leher, telinga */}
            <path d="M8 82C12 63 25 57 40 57S68 63 72 82Z" fill={c.baju} />
            {c.baju === '#ffffff' && <path d="M8 82C12 63 25 57 40 57S68 63 72 82Z" fill="none" stroke="#d6d6d6" />}
            <path d="M33 47h14v12q-7 5-14 0Z" fill={c.kulit} />
            <path d="M33 52q7 4 14 0" stroke={gelap} strokeWidth="3" fill="none" />
            <ellipse cx="24.5" cy="37" rx="3.6" ry="4.6" fill={c.kulit} />
            <ellipse cx="55.5" cy="37" rx="3.6" ry="4.6" fill={c.kulit} />
          </>
        )}

        {/* wajah */}
        <ellipse cx="40" cy="36" rx={c.rambut === 'jilbab' ? 12.5 : 15} ry={c.rambut === 'jilbab' ? 14.5 : 17} fill={c.kulit} />

        {/* rambut / peci */}
        {c.rambut === 'pendek' && <path d="M25 33C24 18 33 13 41 13C50 13 57 19 55 33C52 25 46 22 40 22C33 22 28 26 25 33Z" fill="#1d1a17" />}
        {c.rambut === 'uban' && (
          <path d="M25 33C24 19 33 14 41 14C50 14 57 20 55 33C53 28 50 25 46 24C42 26 34 26 30 25C27 27 26 30 25 33Z" fill="#cfcac3" />
        )}
        {c.rambut === 'jabrik' && (
          <path d="M25 32L26 20L30 23L33 13L37 20L41 11L44 19L49 13L51 22L56 18L55 32C51 25 30 25 25 32Z" fill="#1d1a17" />
        )}
        {c.rambut === 'peci' && (
          <>
            <path d="M25 32C25 27 27 25 30 24H50C53 25 55 27 55 32Z" fill={c.usia === 'tua' ? '#bdb7ae' : '#1d1a17'} />
            <path d="M26 25L27 13Q40 8 53 13L54 25Q40 21 26 25Z" fill="#1b1b1b" />
            <path d="M26.5 22Q40 18 53.5 22" stroke="#3a3a3a" strokeWidth="1.2" fill="none" />
          </>
        )}

        {/* alis, mata, hidung, senyum */}
        <path d="M31 30.5q3-2 6 0M43 30.5q3-2 6 0" stroke={c.usia === 'tua' ? '#8f8a83' : TINTA} strokeWidth="1.6" strokeLinecap="round" fill="none" />
        <circle cx="34" cy="35.5" r="1.8" fill={TINTA} />
        <circle cx="46" cy="35.5" r="1.8" fill={TINTA} />
        <path d="M40 37.5v4.5h-1.6" stroke={gelap} strokeWidth="1.4" strokeLinecap="round" fill="none" />
        <circle cx="30.5" cy="41" r="2.6" fill="#8c5e3e" opacity=".12" />
        <circle cx="49.5" cy="41" r="2.6" fill="#8c5e3e" opacity=".12" />
        <path d="M35 45.5q5 4 10 0" stroke={TINTA} strokeWidth="1.6" strokeLinecap="round" fill="none" />
        {c.usia === 'tua' && <path d="M30 40.5q2 1.5 4 0M46 40.5q2 1.5 4 0" stroke={gelap} strokeWidth="1" fill="none" />}

        {/* aksesoris */}
        {c.kumis && <path d="M34.5 43.6Q40 40.8 45.5 43.6Q40 42.6 34.5 43.6Z" fill={c.usia === 'tua' ? '#9a948c' : '#1d1a17'} stroke={c.usia === 'tua' ? '#9a948c' : '#1d1a17'} strokeWidth="1.2" />}
        {c.jenggot && <path d="M29 42Q31 54 40 55Q49 54 51 42Q47 50 40 50Q33 50 29 42Z" fill="#1d1a17" />}
        {c.kacamata && (
          <g stroke={TINTA} strokeWidth="1.3" fill="#ffffff" fillOpacity=".18">
            <circle cx="34" cy="35.5" r="5" />
            <circle cx="46" cy="35.5" r="5" />
            <path d="M39 35.2h2" fill="none" />
          </g>
        )}
      </g>
    </svg>
  )
}
