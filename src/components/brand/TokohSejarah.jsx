/**
 * Tokoh stickman untuk bagian Sejarah.
 * Rangka tersambung: kepala → leher → badan → lengan (atas + bawah) dan kaki (paha + betis).
 * Setiap ruas adalah <g> bersarang, jadi sendi siku & lutut ikut berputar dari pangkalnya.
 * Pose diatur dari luar lewat aturPose(rig, fase, tokoh) tanpa render ulang React.
 */

const BAHU = [60, 46]
const PINGGUL = [60, 94]
const L_ATAS = 22
const L_BAWAH = 20
const PAHA = 25
const BETIS = 25
const TINTA = 'var(--color-ink)'

const garis = {
  stroke: TINTA,
  strokeWidth: 5,
  strokeLinecap: 'round',
  fill: 'none',
}

/** Pose lengan yang memegang barang (sudut dalam derajat; negatif = ke depan). */
const POSE_LENGAN = {
  petani: { depan: [-22, -158], belakang: null }, // cangkul di bahu
  buruh: { depan: [-75, -15], belakang: [-70, -20] }, // mengangkat peti
  swadaya: { depan: [-22, -158], belakang: null }, // sekop di bahu, ember di tangan belakang
  digital: { depan: [-35, -120], belakang: null }, // memegang HP, pot di tangan belakang
}

const rad = (d) => (d * Math.PI) / 180

/** Hitung & pasang pose. fase dalam radian (kelipatan π = berdiri tegak). */
export function aturPose(rig, fase, tokoh) {
  const s = Math.sin(fase)
  const c = Math.cos(fase)

  // kaki: A (depan) dan B (belakang) berlawanan; lutut menekuk saat kaki diayun maju
  const pahaA = -24 * s
  const pahaB = 24 * s
  const betisA = 34 * Math.max(0, c) * Math.abs(s) + 4
  const betisB = 34 * Math.max(0, -c) * Math.abs(s) + 4

  // badan turun sedikit supaya kaki yang menapak selalu tepat di garis
  const tinggiKaki = (p, b) => PAHA * Math.cos(rad(p)) + BETIS * Math.cos(rad(p + b))
  const turun = PAHA + BETIS - Math.max(tinggiKaki(pahaA, betisA), tinggiKaki(pahaB, betisB))

  const pose = POSE_LENGAN[tokoh] ?? POSE_LENGAN.petani
  const ayun = 18 * s
  const depan = pose.depan ?? [ayun, -22]
  const belakang = pose.belakang ?? [-ayun, -22]

  const set = (el, x, y, a) => el?.setAttribute('transform', `translate(${x} ${y}) rotate(${a.toFixed(2)})`)

  rig.badan?.setAttribute('transform', `translate(0 ${turun.toFixed(2)})`)
  set(rig.pahaA, PINGGUL[0], PINGGUL[1], pahaA)
  set(rig.betisA, 0, PAHA, betisA)
  set(rig.pahaB, PINGGUL[0], PINGGUL[1], pahaB)
  set(rig.betisB, 0, PAHA, betisB)
  set(rig.lenganDepan, BAHU[0], BAHU[1], depan[0])
  set(rig.lenganBawahDepan, 0, L_ATAS, depan[1])
  set(rig.lenganBelakang, BAHU[0], BAHU[1], belakang[0])
  set(rig.lenganBawahBelakang, 0, L_ATAS, belakang[1])
}

function Kaki({ pahaRef, betisRef }) {
  return (
    <g ref={pahaRef}>
      <line x1="0" y1="0" x2="0" y2={PAHA} {...garis} />
      <g ref={betisRef}>
        <line x1="0" y1="0" x2="0" y2={BETIS} {...garis} />
        {/* telapak kaki menghadap depan */}
        <line x1="0" y1={BETIS} x2="7" y2={BETIS} {...garis} strokeWidth="4.5" />
      </g>
    </g>
  )
}

function Lengan({ atasRef, bawahRef, children }) {
  return (
    <g ref={atasRef}>
      <line x1="0" y1="0" x2="0" y2={L_ATAS} {...garis} />
      <g ref={bawahRef}>
        <line x1="0" y1="0" x2="0" y2={L_BAWAH} {...garis} />
        <circle cx="0" cy={L_BAWAH} r="3" fill={TINTA} />
        {children}
      </g>
    </g>
  )
}

/** Barang bawaan; setiap grup diberi class tk-<tokoh> agar bisa dimunculkan/disembunyikan. */
const kelas = (t) => `tk-barang tk-${t}`

export default function TokohSejarah({ rig, className = '' }) {
  const r = (k) => (el) => (rig.current[k] = el)
  return (
    <svg viewBox="0 0 120 150" className={className} aria-hidden="true" overflow="visible">
      <g ref={r('badan')}>
        {/* ===== lengan belakang (di balik badan) ===== */}
        <Lengan atasRef={r('lenganBelakang')} bawahRef={r('lenganBawahBelakang')}>
          {/* ember (1998) */}
          <g className={kelas('swadaya')}>
            <path d="M-5 21Q0 15 5 21" fill="none" stroke={TINTA} strokeWidth="1.8" />
            <path d="M-7 23H7L5.5 35H-5.5Z" fill="#9aa3a8" stroke={TINTA} strokeWidth="2" strokeLinejoin="round" />
            <path d="M-6.4 27H6.4" stroke={TINTA} strokeWidth="1.2" />
          </g>
          {/* pot tanaman (2026) */}
          <g className={kelas('digital')}>
            <path d="M0 22C-6 18-8 12-5 8 0 10 2 16 0 22Z" fill="var(--color-daun)" />
            <path d="M0 22C5 17 9 14 11 9 5 9 1 14 0 22Z" fill="#6f9273" />
            <path d="M-7 22H7L5 33H-5Z" fill="#8c5e3e" stroke={TINTA} strokeWidth="2" strokeLinejoin="round" />
            <path d="M-7.5 22H7.5" stroke={TINTA} strokeWidth="3" strokeLinecap="round" />
          </g>
        </Lengan>

        {/* ===== kaki belakang ===== */}
        <Kaki pahaRef={r('pahaB')} betisRef={r('betisB')} />

        {/* peti barang (1974), dipegang dua tangan di depan badan */}
        <g className={kelas('buruh')}>
          <rect x="86" y="30" width="28" height="24" rx="2" fill="#c89b5e" stroke={TINTA} strokeWidth="2.5" />
          <path d="M86 38H114M100 30V54" stroke={TINTA} strokeWidth="1.6" opacity=".55" />
        </g>

        {/* ===== badan & kepala ===== */}
        <line x1="60" y1="38" x2="60" y2="94" {...garis} />
        <circle cx="60" cy="26" r="12" fill="var(--color-kertas)" stroke={TINTA} strokeWidth="4.5" />
        <circle cx="65.5" cy="25" r="1.7" fill={TINTA} />
        <path d="M63 30.5Q66.5 33 69.5 30" fill="none" stroke={TINTA} strokeWidth="1.6" strokeLinecap="round" />

        {/* topi & aksesoris kepala */}
        <g className={kelas('petani')}>
          {/* caping */}
          <path d="M36 21Q60 -2 84 21Q60 15 36 21Z" fill="#d9b679" stroke={TINTA} strokeWidth="2.2" strokeLinejoin="round" />
          <path d="M48 20L60 4L72 20" fill="none" stroke={TINTA} strokeWidth="1" opacity=".45" />
          <path d="M51 22Q52 34 58 37" fill="none" stroke={TINTA} strokeWidth="1" />
        </g>
        <g className={kelas('buruh')}>
          {/* topi pet */}
          <path d="M47.5 21Q48 9 60 9Q71 9 72.5 19Z" fill="#5a4636" stroke={TINTA} strokeWidth="2.2" strokeLinejoin="round" />
          <path d="M70 18.5L85 21L71 22.5Z" fill="#5a4636" stroke={TINTA} strokeWidth="2" strokeLinejoin="round" />
        </g>
        <g className={kelas('swadaya')}>
          {/* ikat kepala merah-putih */}
          <path d="M48.5 19.5H71.5" stroke="var(--color-coklat)" strokeWidth="4" strokeLinecap="round" />
          <path d="M48.5 23H71.5" stroke="#ffffff" strokeWidth="2.6" strokeLinecap="round" />
          <path d="M49 21L39 26M49 22L41 30" stroke="var(--color-coklat)" strokeWidth="2.4" strokeLinecap="round" />
        </g>
        <g className={kelas('digital')}>
          {/* rambut + earphone */}
          <path d="M49 19Q50 11 60 11Q70 11 71.5 18Q64 14 56 17Q52 18 49 19Z" fill={TINTA} />
          <circle cx="55" cy="27" r="2.2" fill="#ffffff" stroke={TINTA} strokeWidth="1.4" />
        </g>

        {/* ===== kaki depan ===== */}
        <Kaki pahaRef={r('pahaA')} betisRef={r('betisA')} />

        {/* cangkul (1952) di bahu */}
        <g className={kelas('petani')}>
          <path d="M90 49L22 39" stroke="#8a5a2b" strokeWidth="3.5" strokeLinecap="round" />
          <path d="M17 35L28 37L25 53L13 50Z" fill="#9aa3a8" stroke={TINTA} strokeWidth="2" strokeLinejoin="round" />
        </g>
        {/* sekop (1998) di bahu */}
        <g className={kelas('swadaya')}>
          <path d="M90 49L26 39" stroke="#8a5a2b" strokeWidth="3.5" strokeLinecap="round" />
          <path d="M88 44L92 54" stroke={TINTA} strokeWidth="3" strokeLinecap="round" />
          <path d="M27 36L13 38Q6 44 12 49L27 43Z" fill="#9aa3a8" stroke={TINTA} strokeWidth="2" strokeLinejoin="round" />
        </g>

        {/* ===== lengan depan ===== */}
        <Lengan atasRef={r('lenganDepan')} bawahRef={r('lenganBawahDepan')}>
          {/* HP (2026) di tangan depan */}
          <g className={kelas('digital')}>
            <rect x="-5" y="17" width="10" height="17" rx="2" fill={TINTA} />
            <rect x="-3.6" y="19" width="7.2" height="12" rx="1" fill="var(--color-daun)" />
          </g>
        </Lengan>
      </g>
    </svg>
  )
}
