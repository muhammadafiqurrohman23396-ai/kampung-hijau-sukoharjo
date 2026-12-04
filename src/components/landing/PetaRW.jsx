import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Link } from 'react-router'
import { gsap, prefersReducedMotion } from '../../lib/gsap'
import { daftarRT, identitas } from '../../data/kampung'
import WajahKetua from '../peta/WajahKetua'

/* ====================== tata letak peta (unit = viewBox) ====================== */
const VB_PENUH = [0, 0, 1200, 700]
const VB_HP = [200, 85, 830, 560] // di HP fokus ke wilayah RW supaya tidak terlalu kecil

const KOLOM = [
  [245, 165],
  [435, 165],
  [625, 165],
  [815, 175],
]
const BARIS = [
  [125, 225],
  [375, 225],
]

// wilayah tiap RT (urut RT 01 … RT 08: baris atas kiri→kanan, lalu baris bawah)
const WILAYAH = daftarRT.map((d, i) => {
  const [x, w] = KOLOM[i % 4]
  const [y, h] = BARIS[Math.floor(i / 4)]
  return { ...d, x, y, w, h, pin: [x + w / 2, y + h / 2 + 8] }
})

// fasilitas umum (ikon bergaya Google Maps) di sekitar pin
const FASILITAS = [
  { x: 275, y: 165, nama: 'Pos Kamling', warna: '#5e3f2b', ikon: 'rumah' },
  { x: 470, y: 300, nama: 'Taman Baca', warna: '#8c5e3e', ikon: 'buku' },
  { x: 655, y: 165, nama: 'Balai RW', warna: '#1f3d30', ikon: 'rumah' },
  { x: 950, y: 165, nama: 'Musholla Al-Ikhlas', warna: '#2e5743', ikon: 'kubah', kanan: true },
  { x: 275, y: 545, nama: 'Bank Sampah', warna: '#2e5743', ikon: 'daun' },
  { x: 470, y: 420, nama: 'Pos Kamling 2', warna: '#5e3f2b', ikon: 'rumah' },
  { x: 655, y: 545, nama: 'Posyandu Melati', warna: '#8c5e3e', ikon: 'plus' },
  { x: 950, y: 545, nama: 'Kebun Hidroponik', warna: '#2e5743', ikon: 'daun', kanan: true },
]

function Ikon({ jenis }) {
  if (jenis === 'buku') return <path d="M-4.5-3.5h4v7h-4zM.5-3.5h4v7h-4z" fill="#fff" />
  if (jenis === 'kubah') return <path d="M-4.5 4h9v-3a4.5 4.5 0 0 0-9 0zM0-5.5v2" fill="#fff" stroke="#fff" strokeWidth="1" />
  if (jenis === 'daun') return <path d="M-3 4C-5-1-1-5 4-5C4 0 0 4-3 4Z" fill="#fff" />
  if (jenis === 'plus') return <path d="M-1.4-4.5h2.8v3.1h3.1v2.8h-3.1v3.1h-2.8v-3.1h-3.1v-2.8h3.1z" fill="#fff" />
  return <path d="M-4.5 0L0-4.5L4.5 0V4.5h-9z" fill="#fff" />
}

function TeksPeta({ x, y, children, ukuran = 13, warna = '#2e3a33', tebal = 500, anchor = 'start', miring, rotasi }) {
  return (
    <text
      x={x}
      y={y}
      fontSize={ukuran}
      fontWeight={tebal}
      fill={warna}
      stroke="#ffffff"
      strokeWidth="3.5"
      paintOrder="stroke"
      textAnchor={anchor}
      transform={rotasi ? `rotate(${rotasi} ${x} ${y})` : undefined}
      style={{ fontFamily: 'var(--font-sans)', fontStyle: miring ? 'italic' : 'normal' }}
    >
      {children}
    </text>
  )
}

/** Blok-blok bangunan kecil di dalam satu kotak (memberi kesan kampung padat). */
function Bangunan({ x, y, w, h, redup }) {
  const kotak = []
  for (let bx = x + 10; bx + 22 <= x + w - 6; bx += 28) {
    for (let by = y + 12; by + 16 <= y + h - 8; by += 22) kotak.push([bx, by])
  }
  return kotak.map(([bx, by]) => (
    <rect key={`${bx}-${by}`} x={bx} y={by} width="22" height="16" rx="2.5" fill={redup ? '#eeece5' : '#e3e1d8'} />
  ))
}

/* ================================== bagian ================================== */
export default function PetaRW() {
  const root = useRef(null)
  const kartuRef = useRef(null)
  const [aktif, setAktif] = useState(null) // indeks RT yang sedang ditunjuk
  const [kecil, setKecil] = useState(false)
  const [fotoAda, setFotoAda] = useState({}) // foto ketua RT yang benar-benar tersedia

  // cek sekali foto mana yang sudah ada, supaya tidak muncul ikon gambar rusak
  useEffect(() => {
    WILAYAH.forEach((w) => {
      if (!w.foto) return
      const img = new Image()
      img.onload = () => setFotoAda((f) => ({ ...f, [w.rt]: true }))
      img.src = w.foto
    })
  }, [])

  useLayoutEffect(() => {
    const mq = window.matchMedia('(max-width: 767px)')
    const ubah = () => setKecil(mq.matches)
    ubah()
    mq.addEventListener('change', ubah)
    return () => mq.removeEventListener('change', ubah)
  }, [])

  // animasi masuk: peta muncul, batas RW tergambar, pin jatuh satu per satu
  useLayoutEffect(() => {
    if (prefersReducedMotion()) return
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ scrollTrigger: { trigger: '.pr-peta', start: 'top 75%' } })
      tl.from('.pr-peta', { autoAlpha: 0, y: 30, duration: 0.9, ease: 'power3.out' })
        .fromTo('.pr-batas', { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 1.2, ease: 'power1.inOut' }, 0.3)
        .from('.pr-pin', { y: -30, autoAlpha: 0, duration: 0.6, stagger: 0.08, ease: 'bounce.out' }, 0.7)
      gsap.from('.pr-masuk', {
        y: 24,
        autoAlpha: 0,
        duration: 0.9,
        stagger: 0.1,
        ease: 'power3.out',
        scrollTrigger: { trigger: root.current, start: 'top 75%' },
      })
    }, root)
    return () => ctx.revert()
  }, [])

  // kartu wajah + nama muncul / hilang
  useEffect(() => {
    const el = kartuRef.current
    if (!el) return
    if (aktif === null) {
      gsap.to(el, { autoAlpha: 0, scale: 0.85, duration: 0.18, ease: 'power2.in', overwrite: true })
      return
    }
    gsap.fromTo(
      el,
      { autoAlpha: 0, scale: 0.7 },
      { autoAlpha: 1, scale: 1, duration: prefersReducedMotion() ? 0 : 0.35, ease: 'back.out(1.8)', overwrite: true }
    )
  }, [aktif])

  const vb = kecil ? VB_HP : VB_PENUH
  const rt = aktif !== null ? WILAYAH[aktif] : null
  // posisi kartu dalam persen terhadap kotak peta; baris atas → kartu di bawah pin, baris bawah → di atas pin
  const posisiKartu = rt
    ? {
        left: `${((rt.pin[0] - vb[0]) / vb[2]) * 100}%`,
        top: `${((rt.pin[1] - vb[1]) / vb[3]) * 100}%`,
        bawah: rt.pin[1] < 300,
      }
    : null

  // di HP hanya ketukan yang dipakai (hover/fokus bawaan sentuh membuat kartu langsung tertutup lagi)
  const tunjuk = (i) => () => !kecil && setAktif(i)
  const lepas = () => setAktif(null)

  return (
    <section id="peta" ref={root} className="bg-kertas py-20 text-ink sm:py-28" aria-labelledby="pr-judul">
      <div className="mx-auto max-w-[1280px] px-4 sm:px-8">
        <div className="pr-masuk flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="font-sans text-xs font-bold uppercase tracking-[0.18em] text-hutan/70">Peta {identitas.rw}</p>
            <h2 id="pr-judul" className="mt-2 font-serif text-[1.7rem] leading-tight text-hutan sm:text-[2.2rem]">
              Kenali ketua di setiap RT
            </h2>
          </div>
          <p className="font-sans text-[0.75rem] font-bold uppercase tracking-[0.14em] text-hutan/60">
            {kecil ? 'Ketuk wilayah RT di peta' : 'Arahkan kursor ke wilayah RT'}
          </p>
        </div>

        {/* ================= peta ================= */}
        <div
          className="pr-peta relative mt-8 overflow-hidden rounded-[28px] border border-black/5 bg-gading shadow-[0_30px_70px_-40px_rgba(20,42,33,.5)] sm:mt-10"
          onMouseLeave={lepas}
        >
          <svg viewBox={vb.join(' ')} className="block h-auto w-full" role="group" aria-label={`Peta ${identitas.nama}`}>
            {/* latar & bangunan di luar RW (lebih pudar) */}
            <rect x="-50" y="-50" width="1300" height="800" fill="#f6f4ee" />
            {[
              [20, 10, 190, 60],
              [250, 10, 750, 60],
              [1080, 10, 120, 300],
              [1080, 330, 120, 280],
              [250, 660, 780, 60],
              [1080, 660, 120, 60],
              [20, 90, 70, 240],
            ].map(([x, y, w, h]) => (
              <Bangunan key={`${x}-${y}`} x={x} y={y} w={w} h={h} redup />
            ))}

            {/* Kali Mas */}
            <path d="M-30 70C110 150 190 330 120 480S150 690 230 760" stroke="#cfdcd2" strokeWidth="48" fill="none" />
            <TeksPeta x={118} y={330} warna="#5f8a72" miring rotasi={-78} ukuran={15}>
              Kali Mas
            </TeksPeta>

            {/* jalan putih */}
            <g stroke="#ffffff" strokeLinecap="round" fill="none">
              <path d="M200 82H1060M210 82V640M1010 82V640" strokeWidth="16" />
              <path d="M210 362H1060M422 82V640M612 82V640M802 82V640" strokeWidth="14" />
              <path d="M230 237H1010M230 487H1010" strokeWidth="6" />
            </g>
            {/* jalan raya kuning */}
            <path d="M-20 640H1220M1060 -20V720" stroke="#d4ae87" strokeWidth="30" fill="none" />
            <path d="M-20 640H1220M1060 -20V720" stroke="#efe0cc" strokeWidth="24" fill="none" />

            <TeksPeta x={300} y={645} ukuran={14} tebal={600}>
              Jl. Raya Sukoharjo
            </TeksPeta>
            <TeksPeta x={1065} y={250} ukuran={14} tebal={600} rotasi={90}>
              Jl. Sukoharjo Utara
            </TeksPeta>
            <TeksPeta x={640} y={77} ukuran={12}>
              Jl. Sukoharjo I
            </TeksPeta>
            <TeksPeta x={640} y={357} ukuran={12}>
              Jl. Sukoharjo II
            </TeksPeta>
            <TeksPeta x={1040} y={46} ukuran={13} warna="#7d877f" anchor="end">
              RW 06
            </TeksPeta>
            <TeksPeta x={40} y={60} ukuran={13} warna="#7d877f">
              RW 04
            </TeksPeta>

            {/* ============ wilayah RT ============ */}
            {WILAYAH.map((w, i) => {
              const pilih = aktif === i
              return (
                <g
                  key={w.rt}
                  className="cursor-pointer outline-none"
                  role="button"
                  tabIndex={0}
                  aria-label={`${w.rt}, ketua ${w.ketua}, ${w.kk} KK`}
                  onMouseEnter={tunjuk(i)}
                  onMouseLeave={() => !kecil && lepas()}
                  onClick={() => kecil && setAktif((a) => (a === i ? null : i))}
                  onFocus={tunjuk(i)}
                  onBlur={() => !kecil && lepas()}
                >
                  <rect
                    x={w.x}
                    y={w.y}
                    width={w.w}
                    height={w.h}
                    rx="16"
                    fill={pilih ? '#2e5743' : '#e6ece0'}
                    fillOpacity={pilih ? 0.14 : 1}
                    stroke={pilih ? '#2e5743' : 'transparent'}
                    strokeWidth="3"
                    style={{ transition: 'fill .25s, fill-opacity .25s, stroke .25s' }}
                  />
                  <Bangunan x={w.x} y={w.y} w={w.w} h={w.h} />
                  <rect x={w.x} y={w.y} width={w.w} height={w.h} rx="16" fill="transparent" />
                </g>
              )
            })}

            {/* batas RW 05 */}
            <rect
              className="pr-batas"
              x="232"
              y="112"
              width="766"
              height="500"
              rx="22"
              fill="none"
              stroke="#8c5e3e"
              strokeWidth="3"
              strokeDasharray="0.012 0.008"
              pathLength="1"
              pointerEvents="none"
            />
            <TeksPeta x={615} y={104} ukuran={16} tebal={700} warna="#8c5e3e" anchor="middle">
              {identitas.nama} · {identitas.rw}
            </TeksPeta>

            {/* fasilitas */}
            {FASILITAS.map((f) => (
              <g key={f.nama} transform={`translate(${f.x} ${f.y})`} pointerEvents="none">
                <circle r="10" fill={f.warna} stroke="#ffffff" strokeWidth="2" />
                <Ikon jenis={f.ikon} />
                <TeksPeta x={f.kanan ? -15 : 15} y={4.5} ukuran={11.5} warna={f.warna} tebal={600} anchor={f.kanan ? 'end' : 'start'}>
                  {f.nama}
                </TeksPeta>
              </g>
            ))}

            {/* pin RT */}
            {WILAYAH.map((w, i) => (
              <g key={w.rt} transform={`translate(${w.pin[0]} ${w.pin[1]})`} pointerEvents="none">
                <g className="pr-pin">
                  <g style={{ transform: aktif === i ? 'scale(1.25)' : 'scale(1)', transition: 'transform .25s', transformOrigin: '0 0' }}>
                    <ellipse cx="0" cy="2" rx="7" ry="2.5" fill="#000" opacity=".18" />
                    <path d="M0 0C-2.8-7-10.5-12-10.5-20a10.5 10.5 0 1 1 21 0C10.5-12 2.8-7 0 0Z" fill="#8c5e3e" stroke="#5e3f2b" strokeWidth="1.5" />
                    <circle cy="-20" r="3.8" fill="#f6f4ee" />
                  </g>
                  <TeksPeta x={0} y={22} ukuran={15} tebal={700} warna="#2e5743" anchor="middle">
                    {w.rt}
                  </TeksPeta>
                </g>
              </g>
            ))}
          </svg>

          {/* ================= kartu wajah + nama ================= */}
          <div
            className="pointer-events-none absolute z-10 hidden w-max md:block"
            style={{
              left: posisiKartu?.left ?? '50%',
              top: posisiKartu?.top ?? '50%',
              transform: posisiKartu?.bawah ? 'translate(-50%, 48px)' : 'translate(-50%, calc(-100% - 46px))',
            }}
            aria-live="polite"
          >
            <div
              ref={kartuRef}
              style={{ opacity: 0, visibility: 'hidden', transformOrigin: posisiKartu?.bawah ? '50% 0' : '50% 100%' }}
            >
            {rt && (
              <div className="flex items-center gap-3 rounded-2xl bg-white p-2.5 pr-5 shadow-[0_18px_40px_-14px_rgba(0,0,0,.35)] ring-1 ring-black/5 sm:gap-4 sm:p-3 sm:pr-6">
                <WajahKetua rt={rt.rt} foto={fotoAda[rt.rt] ? rt.foto : undefined} className="size-14 shrink-0 rounded-full sm:size-[4.5rem]" />
                <div>
                  <p className="font-sans text-[0.75rem] font-bold uppercase tracking-[0.12em] text-coklat">Ketua {rt.rt}</p>
                  <p className="mt-0.5 text-base font-semibold leading-tight text-ink sm:text-lg">{rt.ketua}</p>
                  <p className="mt-1 text-xs text-ink/60 sm:text-sm">{rt.kk} KK</p>
                </div>
              </div>
            )}
            </div>
          </div>
        </div>

        {/* HP: kartu ketua di bawah peta */}
        {kecil && (
          <div className="mt-4 min-h-[5.5rem]" aria-live="polite">
            {rt ? (
              <div className="flex items-center gap-3 rounded-2xl bg-white p-3 shadow-[0_14px_30px_-16px_rgba(0,0,0,.35)] ring-1 ring-black/5">
                <WajahKetua rt={rt.rt} foto={fotoAda[rt.rt] ? rt.foto : undefined} className="size-16 shrink-0 rounded-full" />
                <div>
                  <p className="font-sans text-[0.75rem] font-bold uppercase tracking-[0.12em] text-coklat">Ketua {rt.rt}</p>
                  <p className="mt-0.5 text-base font-semibold leading-tight text-ink">{rt.ketua}</p>
                  <p className="mt-1 text-xs text-ink/60">{rt.kk} KK</p>
                </div>
              </div>
            ) : (
              <p className="rounded-2xl border border-dashed border-hutan/25 p-4 text-center text-sm text-ink/60">
                Ketuk salah satu wilayah RT untuk melihat ketuanya.
              </p>
            )}
          </div>
        )}

        {/* ke halaman seluruh pengurus */}
        <div className="mt-8 flex justify-center sm:mt-10">
          <Link
            to="/pengurus"
            className="inline-flex h-12 items-center gap-2 rounded-full bg-hutan pl-5 pr-4 text-[0.95rem] font-semibold text-white shadow-[0_12px_28px_-12px_rgba(31,61,48,.7)] transition-colors duration-300 hover:bg-hutan-tua sm:h-14 sm:pl-6 sm:pr-5 sm:text-base"
          >
            Lihat seluruh pengurus
            <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              <path d="M5 12h14M13 6l6 6-6 6" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </Link>
        </div>
      </div>
    </section>
  )
}
