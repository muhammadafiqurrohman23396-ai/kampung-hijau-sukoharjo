import { useLayoutEffect, useRef, useState } from 'react'
import { gsap, prefersReducedMotion } from '../../lib/gsap'

/*
  "Video" ilustrasi layar penuh di panel kiri halaman Masuk: dulu vs sekarang melapor ke RT/RW.
  Semua gambar SVG buatan sendiri (tanpa foto/emoji), digerakkan GSAP, berulang otomatis tanpa tombol.
  Adegan "Dulu" diberi warna sepia seperti kenangan; adegan "Sekarang" berwarna cerah.
*/

const W = {
  hijau: '#1f3d30', hijauSedang: '#2e5743', hijauGelap: '#142a21', malam: '#0e1d17',
  susu: '#dde5d6', susuTua: '#b9c8b1', gading: '#f6f4ee', putih: '#ffffff',
  coklatPucat: '#e8d3bb', coklatMuda: '#d4ae87', coklat: '#8c5e3e', coklatTua: '#5e3f2b',
  kulit: '#c68a5a', kulitGelap: '#a86f45', rambut: '#231a14', abu: '#7d8781', abuMuda: '#c7cfc8',
  selesai: '#2e7a4f', merah: '#b0442c', daun: '#3f7a52', daunMuda: '#6fa173',
}

export const ADEGAN = [
  { era: 'Dulu', judul: 'Harus datang ke rumah pengurus', isi: 'Siang terik berjalan ke rumah Pak RT untuk melapor, ternyata pengurus sedang tidak di rumah.' },
  { era: 'Dulu', judul: 'Pesan tenggelam di grup', isi: 'Laporan lewat grup percakapan tertimbun ratusan pesan lain. Tanpa foto, tanpa catatan, hari demi hari berlalu.' },
  { era: 'Sekarang', judul: 'Cukup dari rumah, foto masalahnya', isi: 'Buka SIPEWA di HP, arahkan kamera, lalu jepret kondisi di lapangan.' },
  { era: 'Sekarang', judul: 'Ceritakan singkat, lalu kirim', isi: 'Pilih kategori, tulis sedikit cerita, dan langsung mendapat nomor tiket.' },
  { era: 'Sekarang', judul: 'Cepat ditindaklanjuti', isi: 'Pengurus RT turun tangan dan warga mendapat kabar sampai pengaduan selesai.' },
]
const DUR = 6

/* =====================================================================
   tokoh & benda
   ===================================================================== */
function Orang({ baju = 'url(#batik-coklat)', lengan = W.coklat, celana = '#2c3832', kulit = W.kulit, peci = false, className = '', rambutPanjang = false }) {
  return (
    <g className={className}>
      <ellipse cx="0" cy="0" rx="26" ry="5" fill="#000" opacity=".16" />
      <g className="kaki-b">
        <path d="M-10-50h12l-1.5 46h-9z" fill={celana} />
        <path d="M-12-1c0-4 4-5 9-5s7 2 7 5z" fill="#3b2a1f" />
      </g>
      <g className="tangan-b">
        <path d="M-16-90c-4 6-5 14-4 22l8 1c0-8 1-15 3-21z" fill={lengan} opacity=".9" />
        <path d="M-17-69l1 17" stroke={kulit} strokeWidth="7" strokeLinecap="round" />
        <circle cx="-16" cy="-50" r="4.6" fill={kulit} />
      </g>
      <g className="kaki-a">
        <path d="M-3-50h12l-1.5 46h-9z" fill={celana} />
        <path d="M-5-1c0-4 4-5 9-5s7 2 7 5z" fill="#3b2a1f" />
      </g>
      <path d="M-17-90c-2 14-2 28 0 42h34c2-14 2-28 0-42-10-5-24-5-34 0z" fill={baju} />
      <path d="M4-93c8 0 13 3 13 3 2 14 2 28 0 42H5z" fill="#000" opacity=".1" />
      <path d="M-6-93l6 8 6-8" fill="none" stroke="#000" strokeOpacity=".25" strokeWidth="1.6" />
      <rect x="-17" y="-51" width="34" height="4" fill="#000" opacity=".18" />
      <g className="tangan-a">
        <path d="M14-90c4 6 5 14 4 22l-8 1c0-8-1-15-3-21z" fill={lengan} />
        <path d="M15-69l1 17" stroke={kulit} strokeWidth="7" strokeLinecap="round" />
        <circle cx="16" cy="-50" r="4.6" fill={kulit} />
      </g>
      <rect x="-4.5" y="-100" width="9" height="10" fill={W.kulitGelap} />
      <g className="kepala">
        <ellipse cx="0" cy="-110" rx="12" ry="13.5" fill={kulit} />
        <ellipse cx="-10" cy="-109" rx="2.6" ry="3.8" fill={W.kulitGelap} />
        {rambutPanjang ? (
          <path d="M-13-108c-2-17 8-21 16-19 9 2 12 9 10 16-6-5-13-6-19-3-1 6-2 13-7 22-3-6-1-12 0-16z" fill={W.rambut} />
        ) : (
          <path d="M-13-108c-1-14 9-19 18-16 6 2 9 7 8 12-5-4-12-5-18-3-3 1-5 4-6 8z" fill={W.rambut} />
        )}
        {peci && (
          <g>
            <path d="M-12-119h24v-9c-4-3-20-3-24 0z" fill="#191919" />
            <path d="M-12-123h24" stroke="#3a3a3a" strokeWidth="1.2" />
          </g>
        )}
        <path d="M3-115h6" stroke={W.rambut} strokeWidth="1.8" strokeLinecap="round" />
        <ellipse cx="6" cy="-110" rx="1.5" ry="2" fill="#1b1410" />
        <path d="M11-108c2 1 2 3 0 4" fill="none" stroke={W.kulitGelap} strokeWidth="1.4" strokeLinecap="round" />
        <circle cx="5" cy="-104" r="3.4" fill="#e07a5f" opacity=".22" />
        <path className="mulut" d="M4-101q3 2.6 6.5 0" fill="none" stroke="#6b3a2a" strokeWidth="1.5" strokeLinecap="round" />
      </g>
    </g>
  )
}

function Sampah({ className = '', lalat = true, s = 1 }) {
  return (
    <g className={className} transform={`scale(${s})`}>
      <ellipse cx="4" cy="0" rx="52" ry="7" fill="#000" opacity=".14" />
      <g className="s-kantong1">
        <path d="M-46 0c-4-22 8-36 22-36 15 0 22 14 19 36z" fill="#46534c" />
        <path d="M-38-30c4-4 10-6 15-5" stroke="#fff" strokeOpacity=".22" strokeWidth="3" strokeLinecap="round" fill="none" />
        <path d="M-27-36l-4-8 6 3 4-5 1 9" fill="#46534c" />
      </g>
      <g className="s-kantong2">
        <path d="M-12 0c-3-28 10-42 28-40 17 2 23 18 19 40z" fill="#16201b" />
        <path d="M-2-32c5-5 12-6 18-4" stroke="#fff" strokeOpacity=".18" strokeWidth="3" strokeLinecap="round" fill="none" />
        <path d="M10-40l-3-9 7 4 5-6v10" fill="#16201b" />
      </g>
      <g className="s-kardus">
        <path d="M24-24l26-6 6 26-26 6z" fill="#c99c6d" />
        <path d="M24-24l26-6 2 8-26 6z" fill="#b5875a" />
        <path d="M36-27l4 20" stroke="#e8d3bb" strokeWidth="3" />
      </g>
      <g className="s-botol">
        <rect x="-60" y="-10" width="22" height="9" rx="4" fill="#9cc3c9" opacity=".85" transform="rotate(-8 -49 -5)" />
        <rect x="-40" y="-10" width="6" height="5" rx="1" fill="#2f6a8a" transform="rotate(-8 -49 -5)" />
      </g>
      <circle className="s-kaleng" cx="-24" cy="-5" r="5" fill="#a1621f" />
      {lalat && (
        <g className="lalat" fill="#151515">
          {[[-22, -56], [6, -64], [30, -48], [-40, -44]].map(([x, y]) => (
            <g key={x}>
              <ellipse cx={x} cy={y} rx="2.2" ry="1.6" />
              <ellipse cx={x - 1} cy={y - 2} rx="2" ry="1.2" fill="#fff" opacity=".6" />
            </g>
          ))}
        </g>
      )}
    </g>
  )
}

function Pot({ x, y, s = 1, className = '' }) {
  return (
    <g className={className} transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse cx="0" cy="0" rx="16" ry="3.5" fill="#000" opacity=".15" />
      <path d="M-13 0h26l4-26h-34z" fill="url(#pot)" />
      <rect x="-18" y="-30" width="36" height="6" rx="2" fill="#a0583a" />
      <path d="M0-30c-14-10-20-26-12-38 6 10 10 22 12 38z" fill={W.daun} />
      <path d="M0-30c12-14 26-16 32-10-8 9-18 12-32 10z" fill={W.daunMuda} />
      <path d="M0-30c-2-18 4-32 14-38 3 14-2 26-14 38z" fill="#4f8b5f" />
      <path d="M0-30c-12-6-24-4-30 2 9 5 19 4 30-2z" fill="#5c9768" />
    </g>
  )
}

function Rumah({ x, y = 548, lebar = 200, tinggi = 170, atap = '#8c5e3e', pintu = W.hijauSedang, jendela = true, children }) {
  const atas = y - tinggi
  return (
    <g>
      <rect x={x} y={atas} width={lebar} height={tinggi} fill="url(#dinding)" />
      <rect x={x} y={y - 14} width={lebar} height="14" fill="#d9cfbd" />
      <polygon points={`${x - 18},${atas + 4} ${x + lebar / 2},${atas - 74} ${x + lebar + 18},${atas + 4}`} fill={atap} />
      {[0.25, 0.5, 0.75].map((f) => (
        <line key={f} x1={x - 18 + (lebar / 2 + 18) * f} y1={atas + 4 - 78 * f} x2={x + lebar + 18 - (lebar / 2 + 18) * f} y2={atas + 4 - 78 * f} stroke="#000" strokeOpacity=".14" strokeWidth="2" />
      ))}
      <polygon points={`${x - 18},${atas + 4} ${x + lebar + 18},${atas + 4} ${x + lebar + 18},${atas + 12} ${x - 18},${atas + 12}`} fill="#000" opacity=".12" />
      <rect x={x + lebar / 2 - 22} y={y - 92} width="44" height="92" rx="3" fill={pintu} />
      <rect x={x + lebar / 2 - 15} y={y - 84} width="30" height="34" rx="2" fill="#000" opacity=".12" />
      <rect x={x + lebar / 2 - 15} y={y - 44} width="30" height="34" rx="2" fill="#000" opacity=".12" />
      <circle cx={x + lebar / 2 + 14} cy={y - 46} r="2.6" fill={W.coklatMuda} />
      {jendela && (
        <g>
          <rect x={x + 18} y={atas + 34} width="46" height="44" rx="3" fill="#cfdccb" stroke="#8a6a4d" strokeWidth="4" />
          {[0, 1, 2, 3].map((i) => (
            <line key={i} x1={x + 26 + i * 10} y1={atas + 36} x2={x + 26 + i * 10} y2={atas + 76} stroke="#5e4a38" strokeWidth="1.6" />
          ))}
        </g>
      )}
      {children}
    </g>
  )
}

function KampungJauh({ warna = '#a9b8a3' }) {
  // siluet atap kampung, menara air, dan pepohonan di kejauhan
  return (
    <g className="jauh" opacity=".9">
      <path d="M-40 470v-60l40-30 40 30 30-26 44 30 40-34 46 34 30-22 44 30v-18l42-30 44 30 34-24 46 32 40-28 50 34v74z" fill={warna} />
      <g fill={warna}>
        <rect x="455" y="320" width="34" height="26" rx="3" />
        <path d="M460 346l-8 90M484 346l8 90M466 380h12" stroke={warna} strokeWidth="4" />
      </g>
      <circle cx="60" cy="372" r="34" fill={warna} opacity=".85" />
      <circle cx="96" cy="384" r="26" fill={warna} opacity=".85" />
      <circle cx="560" cy="380" r="36" fill={warna} opacity=".85" />
    </g>
  )
}

function Tanah({ warna = 'url(#tanah)' }) {
  return (
    <g>
      <rect x="-40" y="520" width="680" height="420" fill={warna} />
      <path d="M-40 520h680" stroke="#000" strokeOpacity=".08" strokeWidth="3" />
      {[-260, -140, -40, 60, 160, 280, 420, 560, 700].map((x) => (
        <line key={x} x1="300" y1="470" x2={x} y2="820" stroke="#000" strokeOpacity=".05" strokeWidth="2" />
      ))}
      {[560, 610, 680, 770].map((y) => (
        <line key={y} x1="-40" y1={y} x2="640" y2={y} stroke="#000" strokeOpacity=".045" strokeWidth="2" />
      ))}
    </g>
  )
}

function Tiang({ x }) {
  return (
    <g>
      <rect x={x - 4} y="220" width="8" height="330" fill="#6f6a60" />
      <rect x={x - 24} y="236" width="48" height="5" fill="#6f6a60" />
    </g>
  )
}

function Ponsel({ x, y, w, h, r = 30, children, klip }) {
  return (
    <g filter="url(#bayang)">
      <rect x={x} y={y} width={w} height={h} rx={r} fill="#111815" />
      <rect x={x + 3} y={y + 3} width={w - 6} height={h - 6} rx={r - 3} fill="none" stroke="#3a4a42" strokeWidth="1.5" />
      <clipPath id={klip}>
        <rect x={x + 9} y={y + 9} width={w - 18} height={h - 18} rx={r - 9} />
      </clipPath>
      <g clipPath={`url(#${klip})`}>{children}</g>
      <rect x={x + w / 2 - 26} y={y + 14} width="52" height="12" rx="6" fill="#111815" />
    </g>
  )
}

function Centang({ cx, cy, r = 14, warna = W.selesai }) {
  return (
    <g>
      <circle cx={cx} cy={cy} r={r} fill={warna} />
      <path d={`M${cx - r * 0.42} ${cy}l${r * 0.3} ${r * 0.3} ${r * 0.55}-${r * 0.6}`} fill="none" stroke="#fff" strokeWidth={r * 0.2} strokeLinecap="round" strokeLinejoin="round" />
    </g>
  )
}

/* =====================================================================
   adegan (kanvas 600 x 800)
   ===================================================================== */
function AdeganDatang() {
  return (
    <g className="adegan a0" filter="url(#kenangan)" style={{ visibility: 'hidden' }}>
      <g className="kamera">
        <rect width="600" height="800" fill="url(#langit-siang)" />
        <g transform="translate(0 -70)">
        <circle className="matahari" cx="470" cy="150" r="90" fill="url(#cahaya-matahari)" />
        <circle className="matahari" cx="470" cy="150" r="30" fill="#f8dcae" />
        <KampungJauh warna="#c7c1a7" />
        <Tanah />
        <Tiang x={44} />
        <Tiang x={560} />
        <path d="M44 240c180 50 336 50 516 0M44 250c180 54 336 54 516 0" fill="none" stroke="#3b3a35" strokeWidth="1.6" />
        <Rumah x={-60} lebar={190} tinggi={176} atap="#8c5e3e" />
        <Pot x={160} y={548} />
        <Pot x={188} y={552} s={0.8} />
        <Rumah x={392} lebar={210} tinggi={190} atap={W.hijau} pintu="#5e3f2b">
          <rect x="428" y="372" width="120" height="30" rx="4" fill={W.coklatMuda} />
          <text x="488" y="392" textAnchor="middle" fontSize="13" fontWeight="800" fill={W.hijauGelap}>Ketua RT 03</text>
          <g className="tanda-tutup">
            <path d="M486 458l11 12 11-12" fill="none" stroke={W.coklatTua} strokeWidth="1.6" />
            <rect x="474" y="469" width="46" height="20" rx="3" fill="#fff" stroke={W.coklat} strokeWidth="2" />
            <text x="497" y="483.5" textAnchor="middle" fontSize="11" fontWeight="800" fill={W.merah}>Tutup</text>
          </g>
        </Rumah>
        <g className="panas" fill="none" stroke="#fff" strokeOpacity=".5" strokeWidth="2" strokeLinecap="round">
          <path d="M150 500c10-6 20 6 30 0s20 6 30 0" />
          <path d="M300 490c10-6 20 6 30 0s20 6 30 0" />
        </g>
        <g className="pejalan" transform="translate(150 556) scale(1.55)">
          <Orang />
          <path className="keringat" d="M16-120c3 4 4 7 1 8s-4-3-1-8z" fill="#8cc0d6" opacity="0" />
        </g>
        <g transform="translate(300 640)"><Sampah s={1.25} /></g>
        <g className="gelembung" opacity="0">
          <circle cx="368" cy="318" r="5" fill="#fff" />
          <circle cx="382" cy="298" r="8" fill="#fff" />
          <ellipse cx="418" cy="252" rx="44" ry="36" fill="#fff" />
          <circle cx="418" cy="252" r="20" fill="none" stroke={W.hijau} strokeWidth="4" />
          <line className="jarum" x1="418" y1="252" x2="418" y2="238" stroke={W.hijau} strokeWidth="4" strokeLinecap="round" />
          <line x1="418" y1="252" x2="428" y2="252" stroke={W.hijau} strokeWidth="4" strokeLinecap="round" />
        </g>
        </g>
      </g>
    </g>
  )
}

const OBROLAN = [
  { nama: 'Bu Sri', w: 150 }, { lapor: true }, { nama: 'Pak Yoga', w: 170 }, { stiker: true }, { nama: 'Mbak Ratna', w: 130 },
  { nama: 'Pak Hadi', w: 176 }, { nama: 'Bu Kartini', w: 120 }, { kanan: true, w: 110 }, { nama: 'Mas Agus', w: 160 }, { nama: 'Bu Wahyuni', w: 140 },
  { stiker: true }, { nama: 'Pak Darmo', w: 168 }, { nama: 'Bu Sri', w: 112 }, { nama: 'Pak Slamet', w: 150 }, { nama: 'Mbak Ratna', w: 172 },
]
const WARNA_NAMA = ['#2f6a8a', '#a1621f', '#6c5a86', '#2e7a4f', '#b0442c']

function AdeganGrup() {
  let y = 210
  const kiri = 196
  const kanan = 404
  const gel = OBROLAN.map((b, i) => {
    let el
    if (b.lapor) {
      el = (
        <g key={i}>
          <rect x={kanan - 168} y={y} width="168" height="62" rx="12" fill="#dcefd6" />
          <text x={kanan - 156} y={y + 20} fontSize="11.5" fontWeight="600" fill="#1d2b24">Pak RT, sampah depan</text>
          <text x={kanan - 156} y={y + 36} fontSize="11.5" fontWeight="600" fill="#1d2b24">No. 14 belum diangkut</text>
          <text x={kanan - 156} y={y + 52} fontSize="11.5" fontWeight="600" fill="#1d2b24">sudah 3 hari.</text>
          <text x={kanan - 12} y={y + 54} textAnchor="end" fontSize="9" fill={W.abu}>08.12</text>
        </g>
      )
      y += 72
    } else if (b.stiker) {
      // pesan suara
      el = (
        <g key={i}>
          <rect x={kiri} y={y} width="170" height="42" rx="12" fill="#fff" />
          <circle cx={kiri + 22} cy={y + 21} r="12" fill="#1f5c45" />
          <path d={`M${kiri + 18} ${y + 14}l10 7-10 7z`} fill="#fff" />
          {[6, 14, 9, 18, 11, 7, 15, 10, 5, 12, 16, 8].map((h, k) => (
            <rect key={k} x={kiri + 44 + k * 9} y={y + 21 - h / 2} width="4" height={h} rx="2" fill="#9aa59e" />
          ))}
        </g>
      )
      y += 52
    } else {
      const x = b.kanan ? kanan - b.w : kiri
      el = (
        <g key={i}>
          <rect x={x} y={y} width={b.w} height={b.kanan ? 34 : 46} rx="12" fill={b.kanan ? '#dcefd6' : '#fff'} />
          {!b.kanan && <text x={x + 12} y={y + 17} fontSize="10.5" fontWeight="700" fill={WARNA_NAMA[i % 5]}>{b.nama}</text>}
          <rect x={x + 12} y={y + (b.kanan ? 14 : 26)} width={b.w - 40} height="7" rx="3.5" fill="#cfd6d0" />
        </g>
      )
      y += b.kanan ? 44 : 56
    }
    return el
  })
  return (
    <g className="adegan a1" filter="url(#kenangan)" style={{ visibility: 'hidden' }}>
      <g className="kamera">
        <rect width="600" height="800" fill="url(#dinding-malam)" />
        <g transform="translate(0 -70)">
        <ellipse cx="300" cy="40" rx="260" ry="160" fill="url(#cahaya-lampu)" />
        {/* jendela: tumpukan sampah di luar */}
        <g>
          <rect x="22" y="150" width="150" height="230" rx="4" fill="#8a6a4d" />
          <rect x="32" y="160" width="130" height="210" fill="url(#langit-senja)" />
          <rect x="32" y="300" width="130" height="70" fill="#b7a98d" />
          <g transform="translate(96 352) scale(.62)"><Sampah className="sampah-jendela" /></g>
          <line x1="97" y1="160" x2="97" y2="370" stroke="#8a6a4d" strokeWidth="6" />
          <path d="M26 154h50c-8 70-8 150 0 222H26z" fill={W.coklatPucat} opacity=".9" />
        </g>
        {/* kalender dinding */}
        <g transform="translate(452 168)">
          <rect width="118" height="134" rx="10" fill="#fff" />
          <rect width="118" height="34" rx="10" fill={W.merah} />
          <rect y="22" width="118" height="12" fill={W.merah} />
          <text x="59" y="24" textAnchor="middle" fontSize="12" fontWeight="800" fill="#fff">November</text>
          {['Kamis', 'Rabu', 'Selasa', 'Senin'].map((h, i) => (
            <g key={h} className={`hari hari-${i}`}>
              <rect x="8" y="42" width="102" height="84" rx="6" fill="#fff" />
              <text x="59" y="94" textAnchor="middle" fontSize="20" fontWeight="800" fill={W.hijau}>{h}</text>
            </g>
          ))}
        </g>
        <rect x="-20" y="610" width="640" height="340" fill="#7a5a3e" />
        <rect x="-20" y="610" width="640" height="10" fill="#8f6c4b" />
        {/* tangan & ponsel */}
        <g className="ponsel-grup"><g transform="translate(300 404) rotate(-5) scale(.84) translate(-300 -380)">
          <Ponsel x={182} y={128} w={236} h={480} klip="klip-grup">
            <rect x="182" y="128" width="236" height="480" fill="#e9e2d6" />
            <g className="alir">{gel}</g>
            <rect x="182" y="128" width="236" height="74" fill="#1f5c45" />
            <circle cx="214" cy="172" r="15" fill={W.coklatMuda} />
            <text x="238" y="168" fontSize="13" fontWeight="800" fill="#fff">Grup Warga RW 05</text>
            <text x="238" y="184" fontSize="10" fill="#fff" opacity=".8">128 anggota</text>
            <g className="lencana-pesan" opacity="0">
              <rect x="318" y="548" width="84" height="28" rx="14" fill="#25a35a" />
              <text x="360" y="566" textAnchor="middle" fontSize="11" fontWeight="800" fill="#fff">+214 pesan</text>
            </g>
          </Ponsel>
          <path d="M150 640c10-60 30-120 40-150 6-18 30-20 30 2l-4 60c20-6 46-4 70 6 30 12 40 40 30 82z" fill={W.kulit} />
          <path d="M184 496c-14 0-22 12-20 26l4 30c2 10 18 8 18-4l2-40c0-8-2-12-4-12z" fill="#b97d4f" />
        </g></g>
        </g>
      </g>
    </g>
  )
}

function AdeganFoto() {
  return (
    <g className="adegan a2" style={{ visibility: 'hidden' }}>
      <g className="kamera">
        <rect width="600" height="800" fill="url(#langit-pagi)" />
        <g transform="translate(0 -70)">
        <g className="sinar" opacity=".5">
          <polygon points="80,0 140,0 330,560 250,560" fill="url(#sinar)" />
          <polygon points="210,0 250,0 420,560 370,560" fill="url(#sinar)" />
        </g>
        <KampungJauh warna="#a9c1aa" />
        <Tanah />
        {/* teras rumah warga */}
        <rect x="-30" y="300" width="300" height="248" fill="url(#dinding)" />
        <rect x="-40" y="282" width="330" height="22" fill="#8c5e3e" />
        <rect x="256" y="300" width="14" height="248" fill="#6e4a32" />
        <rect x="18" y="352" width="96" height="92" rx="4" fill="#cfdccb" stroke="#8a6a4d" strokeWidth="6" />
        <path d="M22 356h34c-6 30-6 56 0 84H22z" fill={W.coklatPucat} />
        <Pot x={226} y={548} s={1.1} />
        {/* pagar */}
        {[300, 340, 380, 420, 460, 500, 540, 580].map((x) => (
          <rect key={x} x={x} y="452" width="10" height="96" rx="3" fill="#e9e4d8" />
        ))}
        <rect x="290" y="470" width="320" height="8" rx="3" fill="#d8d1c2" />
        {/* warga memotret */}
        <g transform="translate(140 556) scale(1.6)">
          <Orang className="pemotret" />
        </g>
        <g className="hp-kecil">
          <g transform="translate(220 372) rotate(-12)">
            <rect x="-11" y="-20" width="22" height="38" rx="5" fill="#111815" />
            <rect x="-8" y="-16" width="16" height="30" rx="3" fill="#9fb8a6" />
          </g>
        </g>
        <polygon className="sorot" points="228,356 336,150 336,560 228,388" fill="#fff" opacity="0" />
        {/* tampilan kamera di ponsel (diperbesar) */}
        <g className="hp-besar">
          <Ponsel x={330} y={130} w={240} h={450} klip="klip-kamera">
            <rect x="330" y="130" width="240" height="450" fill="#cfd9c9" />
            <rect x="330" y="130" width="240" height="250" fill="#e3ecdf" />
            {[350, 390, 430, 470, 510, 550].map((x) => (
              <rect key={x} x={x} y="300" width="12" height="110" rx="3" fill="#f2efe6" />
            ))}
            <rect x="330" y="322" width="240" height="8" fill="#e6e0d2" />
            <rect x="330" y="410" width="240" height="170" fill="#b9c5af" />
            <g transform="translate(452 462) scale(1.15)"><Sampah className="sampah-kamera" /></g>
            <g className="bidik" fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round">
              <path d="M378 380v-26h26M526 380v-26h-26M378 478v26h26M526 478v26h-26" />
            </g>
            <rect x="330" y="130" width="240" height="56" fill="#000" opacity=".35" />
            <text x="450" y="166" textAnchor="middle" fontSize="13" fontWeight="700" fill="#fff">Foto kondisi lapangan</text>
            <rect x="330" y="508" width="240" height="72" fill="#000" opacity=".45" />
            <circle className="rana" cx="450" cy="544" r="22" fill="#fff" />
            <circle cx="450" cy="544" r="27" fill="none" stroke="#fff" strokeWidth="3" />
            <g className="hasil-mini" opacity="0">
              <rect x="368" y="526" width="38" height="38" rx="8" fill="#b9c5af" stroke="#fff" strokeWidth="2.5" />
              <g transform="translate(387 556) scale(.28)"><Sampah lalat={false} /></g>
            </g>
            <rect className="kilat" x="330" y="130" width="240" height="450" fill="#fff" opacity="0" />
          </Ponsel>
          <g className="cek-foto" opacity="0">
            <rect x="356" y="262" width="188" height="40" rx="20" fill="#fff" filter="url(#bayang)" />
            <Centang cx={378} cy={282} r={12} />
            <text x="398" y="287" fontSize="12.5" fontWeight="800" fill={W.hijauGelap}>Foto tersimpan</text>
          </g>
        </g>
        </g>
      </g>
    </g>
  )
}

function AdeganKirim() {
  return (
    <g className="adegan a3" style={{ visibility: 'hidden' }}>
      <g className="kamera">
        <rect width="600" height="800" fill="url(#langit-pagi)" />
        <g transform="translate(0 -70)">
        <g filter="url(#kabur)" opacity=".85">
          <KampungJauh warna="#9fb9a1" />
          <rect x="-40" y="470" width="680" height="480" fill="#b9c8b1" />
          {[[90, 220, 40, '#f6e7cf'], [520, 300, 54, '#e8d3bb'], [160, 470, 30, '#ffffff'], [470, 520, 36, '#dde5d6'], [60, 640, 46, '#e8d3bb']].map(([x, y, r, c]) => (
            <circle key={x + y} cx={x} cy={y} r={r} fill={c} opacity=".7" />
          ))}
        </g>
        {/* balai RW di kejauhan */}
        <g className="balai" transform="translate(470 402)">
          <rect x="-58" y="-46" width="116" height="74" fill="#fff" />
          <polygon points="-70,-44 0,-92 70,-44" fill={W.hijau} />
          <rect x="-36" y="-36" width="72" height="18" rx="3" fill={W.coklatMuda} />
          <text x="0" y="-23" textAnchor="middle" fontSize="11" fontWeight="800" fill={W.hijauGelap}>Balai RW 05</text>
          <rect x="-12" y="-8" width="24" height="36" rx="2" fill={W.coklatTua} />
          <line x1="78" y1="-120" x2="78" y2="28" stroke="#6f6a60" strokeWidth="3" />
          <g className="bendera">
            <rect x="78" y="-118" width="34" height="11" fill={W.merah} />
            <rect x="78" y="-107" width="34" height="11" fill="#fff" />
          </g>
        </g>
        <path className="jejak" d="M300 520C360 420 400 320 452 352" fill="none" stroke={W.coklatMuda} strokeWidth="3" strokeDasharray="7 8" opacity="0" />
        <g className="pesawat" opacity="0">
          <path d="M-20-12L22 0-20 12-12 0z" fill="#fff" stroke={W.coklatTua} strokeWidth="2" strokeLinejoin="round" />
          <path d="M-12 0L22 0" stroke={W.coklatTua} strokeWidth="1.4" />
        </g>
        {/* ponsel dengan formulir SIPEWA */}
        <g className="hp-form"><g transform="translate(275 432) rotate(-3) scale(.86) translate(-275 -400)">
          <Ponsel x={150} y={120} w={250} h={500} klip="klip-form">
            <rect x="150" y="120" width="250" height="500" fill="#f6f7f3" />
            <g className="layar-form">
              <rect x="150" y="120" width="250" height="84" fill={W.hijau} />
              <text x="174" y="180" fontSize="16" fontWeight="800" fill="#fff">Buat Pengaduan</text>
              <rect x="170" y="218" width="210" height="104" rx="14" fill="#c2cdb9" />
              <g transform="translate(272 306) scale(.82)"><Sampah lalat={false} /></g>
              <text x="170" y="346" fontSize="10.5" fontWeight="700" fill={W.abu}>Kategori</text>
              <g className="chip-pilih">
                <rect x="170" y="354" width="88" height="26" rx="13" fill={W.hijau} />
                <text x="214" y="371" textAnchor="middle" fontSize="11" fontWeight="700" fill="#fff">Kebersihan</text>
              </g>
              <rect x="264" y="354" width="96" height="26" rx="13" fill="#fff" stroke="#d5dbd3" />
              <text x="312" y="371" textAnchor="middle" fontSize="11" fontWeight="600" fill={W.abu}>Infrastruktur</text>
              <text x="170" y="402" fontSize="10.5" fontWeight="700" fill={W.abu}>Judul</text>
              <rect x="170" y="408" width="210" height="32" rx="8" fill="#fff" stroke="#d5dbd3" />
              <clipPath id="ketik-judul"><rect className="ketik-judul" x="178" y="410" width="0" height="28" /></clipPath>
              <text x="180" y="429" fontSize="12" fontWeight="600" fill="#1d2b24" clipPath="url(#ketik-judul)">Sampah belum diangkut 3 hari</text>
              <text x="170" y="460" fontSize="10.5" fontWeight="700" fill={W.abu}>Uraian</text>
              <rect x="170" y="466" width="210" height="66" rx="8" fill="#fff" stroke="#d5dbd3" />
              {[170, 140, 96].map((w, i) => (
                <rect key={w} className="ketik-uraian" x="180" y={478 + i * 15} width={w} height="7" rx="3.5" fill="#c7cfc8" />
              ))}
              <g className="tombol-kirim">
                <rect x="170" y="550" width="210" height="44" rx="14" fill={W.hijau} />
                <text x="275" y="577" textAnchor="middle" fontSize="15" fontWeight="800" fill="#fff">Kirim Pengaduan</text>
              </g>
              <circle className="sentuh" cx="275" cy="572" r="22" fill="#fff" opacity="0" />
            </g>
            <g className="layar-sukses" opacity="0">
              <rect x="150" y="120" width="250" height="500" fill="#f6f7f3" />
              <circle cx="275" cy="300" r="62" fill="#e2f0e6" />
              <Centang cx={275} cy={300} r={40} />
              <text x="275" y="404" textAnchor="middle" fontSize="20" fontWeight="800" fill={W.hijauGelap}>Terkirim</text>
              <text x="275" y="428" textAnchor="middle" fontSize="11.5" fill={W.abu}>Simpan nomor tiket Anda</text>
              <rect x="180" y="446" width="190" height="56" rx="14" fill="#fff" stroke="#d5dbd3" />
              <text x="275" y="468" textAnchor="middle" fontSize="10" fill={W.abu}>Nomor tiket</text>
              <text x="275" y="490" textAnchor="middle" fontSize="18" fontWeight="800" fill={W.hijauGelap}>PG-2611-021</text>
            </g>
          </Ponsel>
        </g></g>
        </g>
      </g>
    </g>
  )
}

function AdeganTangani() {
  return (
    <g className="adegan a4" style={{ visibility: 'hidden' }}>
      <g className="kamera">
        <rect width="600" height="800" fill="url(#langit-sore)" />
        <g transform="translate(0 -70)">
        <circle cx="120" cy="250" r="110" fill="url(#cahaya-matahari)" />
        <KampungJauh warna="#c9b89c" />
        <Tanah />
        <Rumah x={-70} lebar={190} tinggi={176} atap="#8c5e3e" />
        <g transform="translate(30 556) scale(1.5)">
          <Orang className="pelapor" />
        </g>
        {/* gerobak */}
        <g transform="translate(492 556) scale(1.25)">
          <ellipse cx="0" cy="6" rx="50" ry="6" fill="#000" opacity=".15" />
          <polygon points="-48,-58 42,-58 34,-14 -40,-14" fill={W.hijauSedang} />
          <polygon points="-48,-58 42,-58 40,-48 -46,-48" fill={W.hijau} />
          <line x1="42" y1="-52" x2="74" y2="-70" stroke={W.coklatTua} strokeWidth="6" strokeLinecap="round" />
          <circle cx="-6" cy="-6" r="13" fill="#151515" />
          <circle cx="-6" cy="-6" r="5" fill="#9aa39c" />
          <g className="isi-gerobak" opacity="0">
            <path d="M-36-58c0-14 10-20 22-20s18 8 16 20zM-6-58c0-16 12-22 24-20 10 2 16 10 14 20z" fill="#2b3530" />
          </g>
        </g>
        {/* pengurus RT menyapu */}
        <g transform="translate(236 540) scale(1.45)">
          <Orang baju={W.hijauSedang} lengan={W.hijauSedang} peci className="petugas" />
          <g className="sapu">
            <line x1="14" y1="-62" x2="48" y2="-6" stroke="#9a6b43" strokeWidth="4" strokeLinecap="round" />
            <path d="M40-12l18-8 9 15-20 6z" fill="#d9b66f" />
          </g>
        </g>
        <g transform="translate(352 566)"><Sampah className="sampah-d" lalat={false} s={1.1} /></g>
        <g className="tanam">
          <Pot x={334} y={566} s={1.05} />
          <Pot x={380} y={570} s={0.9} />
        </g>
        <g className="kilau" fill="#fff4dc">
          {[[318, 500], [392, 488], [356, 462], [420, 522]].map(([x, y]) => (
            <path key={x} d={`M${x} ${y - 12}l3.5 8.5 8.5 3.5-8.5 3.5-3.5 8.5-3.5-8.5-8.5-3.5 8.5-3.5z`} />
          ))}
        </g>
        <g className="notif" opacity="0"><g transform="translate(40 40)">
          <rect x="100" y="136" width="400" height="96" rx="22" fill="#fff" filter="url(#bayang)" />
          <path d="M146 162l20 7v13c0 11-8 19-20 23-12-4-20-12-20-23v-13z" fill={W.hijau} />
          <path d="M137 186l9-8 9 8" fill="none" stroke="#fff" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
          <text x="182" y="166" fontSize="11" fontWeight="700" fill={W.abu}>SIPEWA · baru saja</text>
          <text x="182" y="190" fontSize="16" fontWeight="800" fill={W.hijauGelap}>Pengaduan selesai ditangani</text>
          <text x="182" y="212" fontSize="12" fill={W.abu}>PG-2611-021 · Terima kasih sudah melapor</text>
          <Centang cx={468} cy={184} r={15} />
        </g></g>
        </g>
      </g>
    </g>
  )
}

/* =====================================================================
   gerak
   ===================================================================== */
function bangunLinimasa(akar) {
  const q = gsap.utils.selector(akar)
  const tl = gsap.timeline({ repeat: -1, defaults: { ease: 'power2.out' } })
  const pusat = { svgOrigin: '300 340' }
  const adegan = (i) => {
    const t = i * DUR
    tl.addLabel(`a${i}`, t)
    tl.fromTo(q(`.a${i}`), { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.7, ease: 'power1.inOut' }, t)
    // gerak kamera pelan seperti video (zoom & geser)
    tl.fromTo(q(`.a${i} .kamera`), { scale: 1.1, x: i % 2 ? 14 : -14, ...pusat }, { scale: 1.0, x: 0, duration: DUR, ease: 'none', ...pusat }, t)
    tl.to(q(`.a${i}`), { autoAlpha: 0, duration: 0.7, ease: 'power1.inOut' }, t + DUR - 0.7)
    return t
  }
  const lalat = (sel, t) =>
    tl.fromTo(q(`${sel} .lalat > g`), { x: 0, y: 0 }, { x: 'random(-9,9)', y: 'random(-7,7)', duration: 0.28, repeat: 19, yoyo: true, ease: 'sine.inOut', stagger: 0.04 }, t)
  const jalan = (sel, t, ulang, durasi = 0.34) => {
    tl.fromTo(q(`${sel} .kaki-a`), { rotation: 20 }, { rotation: -20, duration: durasi, repeat: ulang, yoyo: true, ease: 'sine.inOut', transformOrigin: '50% 0%' }, t)
    tl.fromTo(q(`${sel} .kaki-b`), { rotation: -20 }, { rotation: 20, duration: durasi, repeat: ulang, yoyo: true, ease: 'sine.inOut', transformOrigin: '50% 0%' }, t)
    tl.fromTo(q(`${sel} .tangan-a`), { rotation: -18 }, { rotation: 18, duration: durasi, repeat: ulang, yoyo: true, ease: 'sine.inOut', transformOrigin: '50% 0%' }, t)
    tl.fromTo(q(`${sel} .tangan-b`), { rotation: 18 }, { rotation: -18, duration: durasi, repeat: ulang, yoyo: true, ease: 'sine.inOut', transformOrigin: '50% 0%' }, t)
  }

  /* dulu: berjalan ke rumah RT */
  let t = adegan(0)
  tl.fromTo(q('.a0 .pejalan'), { x: 120 }, { x: 352, duration: 3.6, ease: 'none' }, t + 0.3)
  jalan('.a0 .pejalan', t + 0.3, 10)
  tl.fromTo(q('.a0 .matahari'), { scale: 1, svgOrigin: '470 150' }, { scale: 1.12, duration: 0.8, yoyo: true, repeat: 6, ease: 'sine.inOut', svgOrigin: '470 150' }, t)
  tl.fromTo(q('.a0 .panas path'), { x: -6, opacity: 0.2 }, { x: 6, opacity: 0.7, duration: 0.6, yoyo: true, repeat: 8, ease: 'sine.inOut', stagger: 0.2 }, t)
  tl.fromTo(q('.a0 .keringat'), { opacity: 0, y: 0 }, { opacity: 1, y: 8, duration: 0.7, repeat: 2, ease: 'power1.in' }, t + 1.8)
  tl.fromTo(q('.a0 .tanda-tutup'), { rotation: -30, autoAlpha: 0 }, { rotation: 0, autoAlpha: 1, duration: 1, ease: 'elastic.out(1,0.4)', transformOrigin: '50% 0%' }, t + 3.7)
  tl.fromTo(q('.a0 .gelembung'), { scale: 0.3, opacity: 0, svgOrigin: '368 318' }, { scale: 1, opacity: 1, duration: 0.5, ease: 'back.out(2)', svgOrigin: '368 318' }, t + 4.1)
  tl.fromTo(q('.a0 .jarum'), { rotation: 0 }, { rotation: 720, duration: 1.4, ease: 'none', svgOrigin: '418 252' }, t + 4.3)
  lalat('.a0', t)

  /* dulu: pesan tenggelam di grup */
  t = adegan(1)
  tl.fromTo(q('.a1 .ponsel-grup'), { y: 30 }, { y: 0, duration: 1, ease: 'power3.out' }, t)
  tl.fromTo(q('.a1 .alir'), { y: 0 }, { y: -560, duration: 3.8, ease: 'power1.inOut' }, t + 1.0)
  tl.fromTo(q('.a1 .lencana-pesan'), { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.4, ease: 'back.out(2)' }, t + 4.2)
  ;[0, 1, 2].forEach((i) =>
    tl.fromTo(q(`.a1 .hari-${3 - i}`), { scaleY: 1, autoAlpha: 1 }, { scaleY: 0, autoAlpha: 0, duration: 0.45, ease: 'power2.in', transformOrigin: '50% 0%' }, t + 1.4 + i * 1.2)
  )
  lalat('.a1', t)

  /* sekarang: foto dari rumah */
  t = adegan(2)
  tl.fromTo(q('.a2 .pemotret .tangan-a'), { rotation: 0 }, { rotation: -120, duration: 0.6, ease: 'back.out(1.6)', transformOrigin: '50% 0%' }, t + 0.3)
  tl.fromTo(q('.a2 .hp-kecil'), { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.5 }, t + 0.5)
  tl.fromTo(q('.a2 .sorot'), { opacity: 0 }, { opacity: 0.22, duration: 0.6 }, t + 0.9)
  tl.fromTo(q('.a2 .hp-besar'), { scale: 0.3, opacity: 0, svgOrigin: '222 372' }, { scale: 1, opacity: 1, duration: 0.9, ease: 'power3.out', svgOrigin: '222 372' }, t + 0.8)
  tl.fromTo(q('.a2 .bidik'), { scale: 1.25, opacity: 0, svgOrigin: '452 429' }, { scale: 1, opacity: 1, duration: 0.6, ease: 'back.out(1.6)', svgOrigin: '452 429' }, t + 1.6)
  tl.to(q('.a2 .bidik'), { scale: 0.95, duration: 0.25, yoyo: true, repeat: 3, ease: 'sine.inOut', svgOrigin: '452 429' }, t + 2.2)
  tl.fromTo(q('.a2 .rana'), { scale: 1, svgOrigin: '450 544' }, { scale: 0.8, duration: 0.12, yoyo: true, repeat: 1, svgOrigin: '450 544' }, t + 3.1)
  tl.fromTo(q('.a2 .kilat'), { opacity: 0 }, { opacity: 0.95, duration: 0.07, yoyo: true, repeat: 1, ease: 'none' }, t + 3.2)
  tl.fromTo(q('.a2 .hasil-mini'), { opacity: 0, scale: 0.4, svgOrigin: '387 545' }, { opacity: 1, scale: 1, duration: 0.4, ease: 'back.out(2)', svgOrigin: '387 545' }, t + 3.4)
  tl.fromTo(q('.a2 .cek-foto'), { opacity: 0, y: -16 }, { opacity: 1, y: 0, duration: 0.45, ease: 'back.out(2)' }, t + 3.7)
  lalat('.a2', t)

  /* sekarang: ceritakan & kirim */
  t = adegan(3)
  tl.fromTo(q('.a3 .hp-form'), { y: 40 }, { y: 0, duration: 1, ease: 'power3.out' }, t)
  tl.fromTo(q('.a3 .chip-pilih'), { scale: 0.6, opacity: 0, svgOrigin: '214 367' }, { scale: 1, opacity: 1, duration: 0.45, ease: 'back.out(2.5)', svgOrigin: '214 367' }, t + 0.8)
  tl.fromTo(q('.a3 .ketik-judul'), { attr: { width: 0 } }, { attr: { width: 196 }, duration: 1.0, ease: 'steps(28)' }, t + 1.2)
  tl.fromTo(q('.a3 .ketik-uraian'), { scaleX: 0, transformOrigin: '0% 50%' }, { scaleX: 1, duration: 0.4, stagger: 0.35, ease: 'none', transformOrigin: '0% 50%' }, t + 2.2)
  tl.fromTo(q('.a3 .sentuh'), { scale: 0.3, opacity: 0, svgOrigin: '275 572' }, { scale: 1.8, opacity: 0.5, duration: 0.35, yoyo: true, repeat: 1, svgOrigin: '275 572' }, t + 3.4)
  tl.fromTo(q('.a3 .tombol-kirim'), { scale: 1, svgOrigin: '275 572' }, { scale: 0.94, duration: 0.14, yoyo: true, repeat: 1, svgOrigin: '275 572' }, t + 3.45)
  tl.set(q('.a3 .pesawat'), { x: 300, y: 520, rotation: -60, opacity: 0, scale: 1 }, t)
  tl.to(q('.a3 .jejak'), { opacity: 1, duration: 0.3 }, t + 3.7)
  tl.to(q('.a3 .pesawat'), { opacity: 1, duration: 0.15 }, t + 3.7)
  tl.to(q('.a3 .pesawat'), { keyframes: [{ x: 352, y: 420, rotation: -62, duration: 0.35 }, { x: 410, y: 330, rotation: -20, duration: 0.35 }, { x: 452, y: 352, rotation: 30, duration: 0.3 }], ease: 'none' }, t + 3.75)
  tl.to(q('.a3 .pesawat'), { opacity: 0, scale: 0.4, duration: 0.2 }, t + 4.75)
  tl.set(q('.a3 .jejak'), { opacity: 0 }, t + DUR - 0.05)
  tl.fromTo(q('.a3 .layar-sukses'), { opacity: 0 }, { opacity: 1, duration: 0.4 }, t + 4.0)
  tl.fromTo(q('.a3 .balai'), { scale: 1, svgOrigin: '470 430' }, { scale: 1.06, duration: 0.25, yoyo: true, repeat: 1, svgOrigin: '470 430' }, t + 4.75)
  tl.fromTo(q('.a3 .bendera rect'), { skewY: 0 }, { skewY: 7, duration: 0.5, yoyo: true, repeat: 11, ease: 'sine.inOut', transformOrigin: '0% 50%' }, t)

  /* sekarang: cepat ditindaklanjuti */
  t = adegan(4)
  tl.fromTo(q('.a4 .sapu'), { rotation: -14 }, { rotation: 12, duration: 0.3, repeat: 8, yoyo: true, ease: 'sine.inOut', svgOrigin: '14 -62' }, t + 0.4)
  tl.fromTo(q('.a4 .petugas .tangan-a'), { rotation: -30 }, { rotation: -10, duration: 0.3, repeat: 8, yoyo: true, ease: 'sine.inOut', transformOrigin: '50% 0%' }, t + 0.4)
  ;['.s-kaleng', '.s-botol', '.s-kardus', '.s-kantong1', '.s-kantong2'].forEach((k, i) => {
    const el = q(`.a4 .sampah-d ${k}`)
    tl.set(el, { x: 0, y: 0, opacity: 1, scale: 1 }, t)
    tl.to(el, { keyframes: [{ x: 60, y: -90, duration: 0.32, ease: 'power1.out' }, { x: 120, y: -60, scale: 0.55, opacity: 0, duration: 0.3, ease: 'power1.in' }] }, t + 0.8 + i * 0.36)
  })
  tl.fromTo(q('.a4 .sampah-d > ellipse'), { opacity: 0.14 }, { opacity: 0, duration: 0.3 }, t + 2.7)
  tl.fromTo(q('.a4 .isi-gerobak'), { opacity: 0 }, { opacity: 1, duration: 0.4 }, t + 1.6)
  tl.fromTo(q('.a4 .kilau path'), { scale: 0, opacity: 0, transformOrigin: '50% 50%' }, { scale: 1, opacity: 1, duration: 0.35, stagger: 0.1, yoyo: true, repeat: 1, ease: 'back.out(3)', transformOrigin: '50% 50%' }, t + 2.8)
  tl.fromTo(q('.a4 .tanam > g'), { scale: 0, opacity: 0, transformOrigin: '50% 100%' }, { scale: 1, opacity: 1, duration: 0.55, stagger: 0.15, ease: 'back.out(2)', transformOrigin: '50% 100%' }, t + 3.0)
  tl.fromTo(q('.a4 .notif'), { y: -90, opacity: 0 }, { y: 0, opacity: 1, duration: 0.7, ease: 'back.out(1.3)' }, t + 3.3)
  tl.fromTo(q('.a4 .pelapor .tangan-a'), { rotation: 0 }, { rotation: -150, duration: 0.35, transformOrigin: '50% 0%' }, t + 3.8)
  tl.to(q('.a4 .pelapor .tangan-a'), { rotation: -118, duration: 0.2, yoyo: true, repeat: 5, ease: 'sine.inOut', transformOrigin: '50% 0%' }, t + 4.15)

  return tl
}

const BUTIR =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='180' height='180'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")"

/** Video ilustrasi layar penuh untuk panel kiri halaman Masuk. */
export default function CeritaLapor() {
  const akar = useRef(null)
  const [aktif, setAktif] = useState(0)

  useLayoutEffect(() => {
    let terakhir = -1
    const ctx = gsap.context(() => {
      // berputar terus otomatis
      const tl = bangunLinimasa(akar.current)
      tl.eventCallback('onUpdate', () => {
        const i = Math.min(ADEGAN.length - 1, Math.floor(tl.time() / DUR))
        if (i !== terakhir) {
          terakhir = i
          setAktif(i)
        }
      })
      // pengguna yang mematikan animasi di perangkatnya: tampilkan adegan akhir saja
      if (prefersReducedMotion()) tl.pause(DUR * 4 + 5)
    }, akar)
    return () => ctx.revert()
  }, [])

  const a = ADEGAN[aktif]
  const dulu = a.era === 'Dulu'
  return (
    <div ref={akar} className="absolute inset-0">
      <svg
        viewBox="0 0 600 680"
        preserveAspectRatio="xMidYMid slice"
        className="absolute inset-0 size-full"
        role="img"
        aria-label="Video ilustrasi: dulu warga harus datang ke rumah pengurus atau melapor lewat grup percakapan. Sekarang cukup memotret dari rumah, mengirim lewat SIPEWA, dan laporan cepat ditangani."
        style={{ fontFamily: 'var(--font-sans)' }}
      >
        <defs>
          <filter id="kenangan" colorInterpolationFilters="sRGB">
            <feColorMatrix type="matrix" values="0.575 0.538 0.132 0 0  0.244 0.780 0.118 0 0  0.190 0.374 0.392 0 0  0 0 0 1 0" />
          </filter>
          <filter id="bayang" x="-20%" y="-20%" width="140%" height="140%">
            <feDropShadow dx="0" dy="14" stdDeviation="14" floodColor="#0e1d17" floodOpacity=".28" />
          </filter>
          <filter id="kabur"><feGaussianBlur stdDeviation="6" /></filter>
          <linearGradient id="langit-siang" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#f1d9b0" />
            <stop offset=".6" stopColor="#f8eedd" />
          </linearGradient>
          <linearGradient id="langit-pagi" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#bfdccd" />
            <stop offset=".65" stopColor="#f2f1e6" />
          </linearGradient>
          <linearGradient id="langit-sore" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#f0b98a" />
            <stop offset=".55" stopColor="#f8e5c9" />
          </linearGradient>
          <linearGradient id="langit-senja" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#c97e5a" />
            <stop offset="1" stopColor="#efcf9e" />
          </linearGradient>
          <linearGradient id="dinding-malam" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#d9ccb4" />
            <stop offset="1" stopColor="#bcae93" />
          </linearGradient>
          <radialGradient id="cahaya-lampu">
            <stop offset="0" stopColor="#fff6dc" stopOpacity=".9" />
            <stop offset="1" stopColor="#fff6dc" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="cahaya-matahari">
            <stop offset="0" stopColor="#fff2d4" stopOpacity=".95" />
            <stop offset="1" stopColor="#fff2d4" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="sinar" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#fff" stopOpacity=".9" />
            <stop offset="1" stopColor="#fff" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="dinding" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#fbf8f1" />
            <stop offset="1" stopColor="#e9e1d1" />
          </linearGradient>
          <linearGradient id="tanah" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#cfd8c6" />
            <stop offset="1" stopColor="#a9b8a1" />
          </linearGradient>
          <linearGradient id="pot" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#b8673f" />
            <stop offset="1" stopColor="#8f4a2c" />
          </linearGradient>
          <pattern id="batik-coklat" width="10" height="10" patternUnits="userSpaceOnUse">
            <rect width="10" height="10" fill="#8c5e3e" />
            <path d="M5 1l2 4-2 4-2-4z" fill="#d4ae87" opacity=".8" />
            <circle cx="0" cy="0" r="1.3" fill="#e8d3bb" opacity=".7" />
            <circle cx="10" cy="10" r="1.3" fill="#e8d3bb" opacity=".7" />
          </pattern>
        </defs>
        <rect width="600" height="680" fill={W.gading} />
        <AdeganDatang />
        <AdeganGrup />
        <AdeganFoto />
        <AdeganKirim />
        <AdeganTangani />
      </svg>

      {/* nuansa sinematik: butiran film, vignet, gelap atas-bawah agar teks terbaca */}
      <div
        className={`pointer-events-none absolute inset-0 mix-blend-overlay transition-opacity duration-700 ${dulu ? 'opacity-40' : 'opacity-15'}`}
        style={{ backgroundImage: BUTIR }}
      />
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_55%,rgba(14,29,23,.45))]" />
      <div className="pointer-events-none absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-hijau-malam/75 to-transparent" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[46%] bg-gradient-to-t from-hijau-malam via-hijau-malam/75 to-transparent" />

      {/* teks di dalam video */}
      <div className="absolute inset-x-0 bottom-0 z-10 px-6 pb-14 lg:px-10 lg:pb-9 xl:px-12 xl:pb-10">
        <span
          className={`inline-flex items-center gap-2 rounded-full px-3 py-1 text-[0.8rem] font-bold lg:px-3.5 lg:py-1.5 lg:text-sm tracking-[0.04em] transition-colors duration-500 ${
            dulu ? 'bg-coklat-tua/90 text-coklat-pucat' : 'bg-coklat-muda text-hijau-gelap'
          }`}
        >
          <span className={`size-2 rounded-full ${dulu ? 'bg-coklat-pucat/70' : 'animate-pulse bg-hijau'}`} />
          {dulu ? 'Dulu' : 'Sekarang dengan SIPEWA'}
        </span>
        <div key={aktif} className="mt-3 max-w-[34rem] animate-[muncul-teks_.6s_ease-out] lg:mt-4">
          <p className="text-[1.45rem] font-bold leading-tight text-white sm:text-[1.7rem] lg:text-[1.85rem] xl:text-[2.1rem]">{a.judul}</p>
          <p className="mt-1.5 text-[0.95rem] leading-snug text-white/80 lg:mt-2 lg:text-[1.05rem] lg:leading-relaxed">{a.isi}</p>
        </div>
      </div>
    </div>
  )
}
