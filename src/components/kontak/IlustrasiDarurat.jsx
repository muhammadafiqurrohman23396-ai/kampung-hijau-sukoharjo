/*
  Ilustrasi kecil untuk tiap kontak darurat (digambar sendiri, palet kampung).
  Kanvas 64×64, dipotong bulat oleh wadahnya. Garis tepi hijau tua, isi krem/hijau susu/coklat,
  merah bata hanya untuk tanda darurat (palang, sirene, api).
  Bagian yang bergerak memakai kelas .kd-* (lihat index.css).
*/

const GARIS = '#1f3d30'
const KREM = '#f6f4ee'
const SUSU = '#dde5d6'
const SUSU_TUA = '#b9c8b1'
const COKLAT_MUDA = '#d4ae87'
const COKLAT_PUCAT = '#e8d3bb'
const COKLAT = '#8c5e3e'
const COKLAT_TUA = '#5e3f2b'
const MERAH = '#b0442c'

const tepi = { stroke: GARIS, strokeWidth: 1.4, strokeLinejoin: 'round', strokeLinecap: 'round' }

const Tanah = ({ y = 47 }) => <path d={`M0 ${y}h64v${64 - y}H0z`} fill={SUSU_TUA} />

function Ambulans() {
  return (
    <>
      <Tanah />
      {/* garis laju */}
      <path d="M2 29h5M0 33.5h6M3 38h4" stroke={COKLAT_MUDA} strokeWidth="1.6" strokeLinecap="round" />
      {/* badan & kabin */}
      <path d="M10 24h33v20H10z" fill="#fff" {...tepi} />
      <path d="M43 29h6l5.5 7v8H43z" fill="#fff" {...tepi} />
      <path d="M45.5 31.2h3l3.4 4.6h-6.4z" fill={SUSU} {...tepi} strokeWidth="1" />
      {/* garis merah & palang */}
      <path d="M10 38.4h44.5v2.6H10z" fill={MERAH} />
      <path d="M24.5 26.6h3.2v3.2h3.2V33h-3.2v3.2h-3.2V33h-3.2v-3.2h3.2z" fill={MERAH} />
      {/* sirene */}
      <rect x="20" y="20.4" width="7" height="3.6" rx="1.2" fill={MERAH} {...tepi} strokeWidth="1" />
      <circle className="kd-sirene" cx="23.5" cy="22" r="5.5" fill={MERAH} opacity=".35" />
      {/* roda */}
      <circle cx="19" cy="44.5" r="4.6" fill={GARIS} />
      <circle cx="19" cy="44.5" r="1.8" fill={SUSU} />
      <circle cx="47" cy="44.5" r="4.6" fill={GARIS} />
      <circle cx="47" cy="44.5" r="1.8" fill={SUSU} />
    </>
  )
}

function Kebakaran() {
  return (
    <>
      <Tanah />
      {/* asap */}
      <circle className="kd-asap" cx="47" cy="11" r="3.4" fill={SUSU_TUA} />
      <circle className="kd-asap kd-asap-b" cx="51.5" cy="7" r="2.4" fill={SUSU_TUA} />
      {/* rumah */}
      <path d="M14 29h29v18H14z" fill={KREM} {...tepi} />
      <path d="M10 30.5 28.5 15 47 30.5z" fill={COKLAT} {...tepi} />
      <path d="M25 37h7v10h-7z" fill={COKLAT_MUDA} {...tepi} strokeWidth="1.1" />
      <path d="M17 33.5h5.5V39H17z" fill={SUSU} {...tepi} strokeWidth="1.1" />
      {/* api dari atap */}
      <g className="kd-api">
        <path d="M45 31c-7.5-3-7-11.5-1.2-16.5-.3 4.2 2.6 5.6 3.6 3.6 3.6 4.4 5.2 11.3-2.4 12.9z" fill={MERAH} />
        <path d="M45.6 29.4c-3.5-1.6-3-5.6-.4-7.6.4 2.2 2 2.6 2.6 1.6 1.8 2.4 1.6 5.6-2.2 6z" fill={COKLAT_MUDA} />
      </g>
      <g className="kd-api kd-api-b">
        <path d="M37.6 33.4c-4-1.6-3.6-6.4-.6-9 0 2.2 1.4 3 2 1.9 2 2.4 2.6 6.2-1.4 7.1z" fill={MERAH} />
      </g>
    </>
  )
}

function Polisi() {
  // topi polisi Indonesia (coklat) dengan lencana
  return (
    <>
      <circle cx="32" cy="34" r="22" fill={SUSU} />
      <g className="kd-angguk">
        <path d="M13 35c0-9.5 8.6-16 19-16s19 6.5 19 16z" fill={COKLAT} {...tepi} />
        <path d="M12.5 34.6h39v5.4h-39z" fill={COKLAT_TUA} {...tepi} />
        <path d="M13 36.6h38" stroke={COKLAT_MUDA} strokeWidth="1.1" />
        <path d="M14.5 40h35c-2.2 5.2-8.4 7.4-17.5 7.4S16.7 45.2 14.5 40z" fill={GARIS} {...tepi} />
        {/* lencana */}
        <path d="M32 22.4l5.2 2v4.2c0 3.6-2.5 5.8-5.2 6.8-2.7-1-5.2-3.2-5.2-6.8v-4.2z" fill={COKLAT_MUDA} {...tepi} strokeWidth="1.1" />
        <path d="M32 26.2l.95 1.9 2.1.3-1.5 1.5.35 2.1L32 31l-1.9 1 .35-2.1-1.5-1.5 2.1-.3z" fill={COKLAT_TUA} />
      </g>
    </>
  )
}

function Listrik() {
  return (
    <>
      <Tanah />
      {/* rumah gelap di belakang */}
      <path d="M47 35h14v12H47z" fill={SUSU} {...tepi} strokeWidth="1.1" />
      <path d="M45 36 54 28.5l9 7.5z" fill={COKLAT} {...tepi} strokeWidth="1.1" />
      <path d="M51.5 39.5h5v4h-5z" fill={GARIS} />
      {/* tiang & palang */}
      <path d="M22 12h4v36h-4z" fill={COKLAT} {...tepi} />
      <path d="M13 16h22v3H13z" fill={COKLAT_TUA} {...tepi} strokeWidth="1.1" />
      <circle cx="15.5" cy="14.6" r="1.6" fill={KREM} {...tepi} strokeWidth="1" />
      <circle cx="32.5" cy="14.6" r="1.6" fill={KREM} {...tepi} strokeWidth="1" />
      {/* kabel: satu utuh, satu putus menjuntai */}
      <path d="M15.5 16.4Q8 21 -1 19" fill="none" stroke={GARIS} strokeWidth="1.2" />
      <path d="M32.5 16.4Q38.5 22 38.6 33" fill="none" stroke={GARIS} strokeWidth="1.2" />
      {/* percikan di ujung kabel putus */}
      <g className="kd-percik">
        <path d="M38.6 27.6l1.9 3.6 4-.7-2.9 2.9 1.9 3.6-3.6-1.6-2.8 2.9.3-4-3.6-1.6 3.9-1z" fill={COKLAT_MUDA} stroke={MERAH} strokeWidth="1.1" strokeLinejoin="round" />
        <path d="M44.6 26.2l2.2-2.4M45.8 31.8h3M42.2 23.6l.5-3M33.6 27.4l-2-1.8" stroke={MERAH} strokeWidth="1.3" strokeLinecap="round" />
      </g>
    </>
  )
}

function Puskesmas() {
  return (
    <>
      <Tanah />
      {/* pohon kecil */}
      <circle cx="8" cy="36" r="5" fill={SUSU} {...tepi} strokeWidth="1.1" />
      <path d="M8 41v6" stroke={COKLAT} strokeWidth="1.6" />
      {/* gedung */}
      <path d="M14 26h38v21H14z" fill={KREM} {...tepi} />
      <path d="M12 22h42v5H12z" fill="#2e5743" {...tepi} />
      <path d="M17.5 31h7v6h-7zM41.5 31h7v6h-7z" fill={SUSU} {...tepi} strokeWidth="1.1" />
      <path d="M28.5 35h9v12h-9z" fill={SUSU_TUA} {...tepi} strokeWidth="1.1" />
      <path d="M33 35v12" stroke={GARIS} strokeWidth="1" />
      {/* papan palang */}
      <g className="kd-denyut">
        <circle cx="33" cy="14" r="6.6" fill="#fff" {...tepi} />
        <path d="M31.4 10h3.2v2.4H37v3.2h-2.4V18h-3.2v-2.4H29v-3.2h2.4z" fill={MERAH} />
      </g>
      <path d="M33 20.6V22" stroke={GARIS} strokeWidth="1.4" />
    </>
  )
}

function PosKamling() {
  return (
    <>
      {/* langit malam */}
      <path d="M0 0h64v47H0z" fill="#2e5743" />
      <circle cx="49" cy="13" r="4.4" fill={COKLAT_PUCAT} />
      <circle cx="51" cy="11.6" r="3.6" fill="#2e5743" />
      <circle cx="14" cy="10" r=".9" fill={KREM} />
      <circle cx="38" cy="8" r=".7" fill={KREM} />
      <Tanah />
      {/* gardu */}
      <path d="M16 26v21M44 26v21" stroke={COKLAT_TUA} strokeWidth="2.6" strokeLinecap="round" />
      <path d="M13 36h34v3.6H13z" fill={COKLAT} {...tepi} strokeWidth="1.2" />
      <path d="M9 27.5 30 15l21 12.5z" fill={COKLAT_TUA} {...tepi} />
      {/* lampu */}
      <path d="M21.5 27.4v2" stroke={GARIS} strokeWidth="1" />
      <circle className="kd-lampu" cx="21.5" cy="31.4" r="5.4" fill={COKLAT_PUCAT} opacity=".35" />
      <circle cx="21.5" cy="31.4" r="2" fill={COKLAT_PUCAT} {...tepi} strokeWidth=".9" />
      {/* kentongan */}
      <path d="M37 27.4v1.6" stroke={GARIS} strokeWidth="1" />
      <g className="kd-kentongan">
        <rect x="34.8" y="29" width="4.4" height="9" rx="2.2" fill={COKLAT_MUDA} {...tepi} strokeWidth="1.1" />
        <path d="M37 31v5" stroke={COKLAT_TUA} strokeWidth="1" strokeLinecap="round" />
      </g>
    </>
  )
}

const ILUSTRASI = {
  ambulans: Ambulans,
  api: Kebakaran,
  polisi: Polisi,
  listrik: Listrik,
  puskesmas: Puskesmas,
  pos: PosKamling,
}

export default function IlustrasiDarurat({ nama, className = '' }) {
  const Isi = ILUSTRASI[nama] ?? Ambulans
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <rect width="64" height="64" fill={KREM} />
      <Isi />
    </svg>
  )
}
