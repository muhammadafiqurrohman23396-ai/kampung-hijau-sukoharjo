import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router'
import { formatTanggal } from '../../data/kabar'
import { getLenis } from '../../lib/lenis'

/*
  Komponen bersama halaman Kabar Kampung. Font konsisten:
  - judul besar  : font-serif (Besley)
  - judul kartu  : font-sans bold huruf kapital (Atkinson Hyperlegible)
  - label kecil  : font-sans huruf kapital berjarak lebar
*/

const IKON = {
  program: 'M12 3l2.4 4.9 5.4.8-3.9 3.8.9 5.4L12 15.4 7.2 17.9l.9-5.4L4.2 8.7l5.4-.8z',
  pencapaian: 'M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0V4ZM7 6H4v2a3 3 0 0 0 3 3M17 6h3v2a3 3 0 0 1-3 3',
  umkm: 'M4 10h16l-1.5-5h-13zM5 10v9h14v-9M9 19v-5h6v5',
}

/** Foto artikel: foto khusus → cadangan → latar hijau dengan ikon (sementara). */
export function FotoArtikel({ item, className = '' }) {
  const urutan = [item.foto, item.cadangan].filter(Boolean)
  const [ke, setKe] = useState(0)
  const src = urutan[ke]
  return (
    <div className={`relative overflow-hidden bg-susu ${className}`}>
      {src ? (
        <img
          src={src}
          alt=""
          loading="lazy"
          decoding="async"
          onError={() => setKe((k) => k + 1)}
          className="absolute inset-0 size-full object-cover transition-transform duration-700 group-hover:scale-105"
        />
      ) : (
        <div className="absolute inset-0 grid place-items-center bg-[radial-gradient(ellipse_at_30%_25%,#3d6b55,#142a21)]">
          <svg viewBox="0 0 24 24" className="size-16 text-white/30" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinejoin="round" aria-hidden="true">
            <path d={IKON[item.jenis] ?? IKON.program} />
          </svg>
        </div>
      )}
    </div>
  )
}

/** Baris kecil: KATEGORI · TANGGAL · X MENIT BACA */
export function MetaArtikel({ item, className = '' }) {
  return (
    <p className={`flex flex-wrap items-center gap-x-3 gap-y-1 text-[0.7rem] font-medium uppercase tracking-[0.12em] ${className}`}>
      <span className="font-semibold text-coklat">{item.label}</span>
      {item.tanggal && <span className="text-ink/55">{formatTanggal(item.tanggal)}</span>}
      {item.menit && <span className="text-ink/55">{item.menit} menit baca</span>}
      {item.rt && <span className="text-ink/55">{item.rt}</span>}
    </p>
  )
}

const Panah = () => (
  <svg viewBox="0 0 24 24" className="size-4 transition-transform duration-200 group-hover:translate-x-1" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
    <path d="M5 12h14M13 6l6 6-6 6" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)

/**
 * Kartu artikel (referensi: arkaliving): foto, meta, judul kapital tebal, ringkasan,
 * "SELENGKAPNYA →" bergaris bawah. UMKM: tombolnya "PESAN VIA WHATSAPP →".
 */
export function KartuArtikel({ item }) {
  const umkm = item.jenis === 'umkm'
  const isi = (
    <>
      <FotoArtikel item={item} className="aspect-[16/10]" />
      <MetaArtikel item={item} className="mt-6" />
      <h3 className="mt-4 text-[1.45rem] font-extrabold uppercase leading-[1.15] tracking-[-0.01em] text-ink transition-colors duration-200 group-hover:text-coklat sm:text-[1.6rem]">
        {item.judul}
      </h3>
      <p className="mt-4 flex-1 text-[1.02rem] leading-relaxed text-ink/70">{item.ringkas}</p>
      <span className="mt-8 flex items-center gap-2 border-b border-ink/25 pb-4 text-[0.8rem] font-bold uppercase tracking-[0.18em] text-ink">
        {umkm ? 'Pesan via WhatsApp' : 'Selengkapnya'}
        <Panah />
      </span>
    </>
  )
  return (
    <article className="h-full">
      {umkm ? (
        <a
          href={`https://wa.me/${item.wa}?text=${encodeURIComponent(`Halo ${item.judul}, saya warga RW 05 ingin memesan.`)}`}
          target="_blank"
          rel="noreferrer"
          className="group flex h-full flex-col"
        >
          {isi}
        </a>
      ) : (
        <Link to={`/kabar/${item.slug}`} className="group flex h-full flex-col">
          {isi}
        </Link>
      )}
    </article>
  )
}

/** Kepala halaman bergaya Maksimedia: latar hijau tua, jejak halaman, judul serif, deskripsi. */
export function KepalaKabar({ jejak, judul, deskripsi, children, kembali = '/#kabar' }) {
  return (
    <>
      <header className="relative overflow-hidden bg-hijau-gelap text-white">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_15%_20%,rgba(61,107,85,.4),transparent_55%),radial-gradient(ellipse_at_85%_80%,rgba(0,0,0,.5),transparent_60%)]" />
        <div
          className="absolute inset-0 opacity-[0.07]"
          style={{ backgroundImage: 'radial-gradient(circle, #ffffff 1px, transparent 1.2px)', backgroundSize: '44px 44px' }}
          aria-hidden="true"
        />
        <div className="relative mx-auto max-w-[1280px] px-4 pb-20 pt-28 sm:px-8 sm:pb-28 sm:pt-32 lg:px-14 lg:pt-40">
          <nav aria-label="Jejak halaman" className="text-[0.8rem] font-medium uppercase tracking-[0.14em]">
            {jejak.map((j, i) => (
              <span key={j.label}>
                {i > 0 && <span className="mx-3 text-white/40">/</span>}
                {j.to ? (
                  <Link to={j.to} className="text-white/55 transition-colors hover:text-white">
                    {j.label}
                  </Link>
                ) : (
                  <span className="text-coklat-muda">{j.label}</span>
                )}
              </span>
            ))}
          </nav>
          {children}
          <h1 className="mt-8 font-serif text-[clamp(2.5rem,6vw,4.6rem)] font-medium leading-[1] tracking-[-0.01em]">{judul}</h1>
          {deskripsi && <p className="mt-8 max-w-3xl text-[1.15rem] leading-relaxed text-white/65 sm:text-[1.35rem]">{deskripsi}</p>}
        </div>
      </header>
      <div className="border-b border-black/10 bg-white">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-8 lg:px-14">
          <Link to={kembali} className="inline-flex min-h-14 items-center gap-3 text-base font-medium text-hijau transition-colors hover:text-coklat">
            <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
              <path d="M19 12H5M11 6l-6 6 6 6" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            Beranda
          </Link>
        </div>
      </div>
    </>
  )
}

/**
 * Deret tab bagian halaman (menempel di atas saat digulir), gaya tab Kabar Kampung:
 * huruf kapital berjarak lebar, segitiga emas di bawah tab aktif.
 * Tab aktif mengikuti bagian yang sedang dibaca; di HP tab aktif digeser supaya terlihat.
 * bagian = [{ id, label }], id harus sama dengan id <section> di halaman.
 */
export function NavBagian({ bagian }) {
  const [aktif, setAktif] = useState(bagian[0]?.id)
  const deret = useRef(null)

  useEffect(() => {
    const el = bagian.map((b) => document.getElementById(b.id)).filter(Boolean)
    const io = new IntersectionObserver(
      (entri) => {
        const terlihat = entri.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)
        if (terlihat[0]) setAktif(terlihat[0].target.id)
      },
      { rootMargin: '-30% 0px -60% 0px' }
    )
    el.forEach((e) => io.observe(e))
    return () => io.disconnect()
  }, [bagian])

  useEffect(() => {
    const ul = deret.current
    const tombol = ul?.querySelector(`[data-tab="${aktif}"]`)
    if (ul && tombol && ul.scrollWidth > ul.clientWidth) ul.scrollTo({ left: tombol.offsetLeft - 16, behavior: 'smooth' })
  }, [aktif])

  const lompat = (id) => {
    const el = document.getElementById(id)
    if (!el) return
    const lenis = getLenis()
    // header melayang + deret tab ikut menutupi bagian atas layar
    const tutup = window.innerWidth >= 1024 ? 166 : 148
    if (lenis) lenis.scrollTo(el, { offset: -tutup })
    else el.scrollIntoView({ behavior: 'smooth' })
  }

  return (
    <nav aria-label="Bagian halaman" className="sticky top-[84px] z-30 border-b border-black/10 bg-gading/95 backdrop-blur lg:top-[102px]">
      <ul
        ref={deret}
        className="relative mx-auto flex max-w-[1280px] gap-8 overflow-x-auto px-4 [scrollbar-width:none] sm:justify-center sm:gap-12 sm:px-8 lg:px-14"
      >
        {bagian.map((b) => {
          const pilih = b.id === aktif
          return (
            <li key={b.id} className="shrink-0">
              <button
                type="button"
                data-tab={b.id}
                onClick={() => lompat(b.id)}
                aria-current={pilih ? 'true' : undefined}
                className={`relative min-h-14 pb-1 text-[0.85rem] font-medium uppercase tracking-[0.24em] transition-colors sm:text-[0.95rem] ${
                  pilih ? 'text-ink' : 'text-ink/45 hover:text-ink/70'
                }`}
              >
                {b.label}
                <span
                  className={`absolute bottom-0 left-1/2 -translate-x-1/2 border-x-[7px] border-t-[8px] border-x-transparent border-t-coklat transition-opacity ${
                    pilih ? 'opacity-100' : 'opacity-0'
                  }`}
                  aria-hidden="true"
                />
              </button>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}

/** Kepala tiap bagian halaman: label kecil hijau + judul serif. */
export function KepalaBagian({ label, judul, children }) {
  return (
    <div className="max-w-3xl">
      <p className="text-[0.8rem] font-semibold uppercase tracking-[0.2em] text-coklat">{label}</p>
      <h2 className="mt-3 font-serif text-[clamp(2rem,3.6vw,2.8rem)] font-medium leading-[1.05] text-hijau">{judul}</h2>
      {children}
    </div>
  )
}
