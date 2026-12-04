import { useLayoutEffect, useRef } from 'react'
import { Link, useLocation } from 'react-router'
import { gsap, prefersReducedMotion } from '../lib/gsap'
import { getLenis } from '../lib/lenis'
import { lompatHalus } from '../lib/lompat'
import { hubungi, identitas, navigasi } from '../data/kampung'
import Logo from './brand/Logo'
import { Ikon } from './IkonSosial'

/*
  Footer utama, tampil di semua halaman.
  Atas: identitas kampung. Tengah: empat kolom tautan.
  Bawah: hak cipta dan tombol kembali ke atas. Warna gelap kehijauan, aksen emas seperti header.
*/

const LAYANAN = [
  { label: 'Lapor warga (SIPEWA)', to: '/masuk' },
  { label: 'Kontak darurat', to: '/#kontak' },
  { label: 'Kabar & kegiatan', to: '/kabar' },
  { label: 'UMKM warga', to: '/kabar?filter=umkm' },
  { label: 'Fasilitas umum', to: '/tentang#fasilitas' },
]

const TAUTAN =
  'group inline-flex min-h-9 items-center text-[0.98rem] text-white/70 transition-colors hover:text-white'
const GARIS =
  'bg-[linear-gradient(currentColor,currentColor)] bg-[length:0%_1px] bg-left-bottom bg-no-repeat pb-0.5 transition-[background-size] duration-300 group-hover:bg-[length:100%_1px]'

function JudulKolom({ children }) {
  return <h2 className="font-mono text-[0.75rem] uppercase tracking-[0.12em] text-coklat-muda">{children}</h2>
}

export default function FooterUtama() {
  const root = useRef(null)
  const { pathname } = useLocation()

  // sudah di beranda: langsung pindah ke Kontak Darurat tanpa memuat ulang halaman
  const keBagian = (to) => (e) => {
    if (to === '/#kontak' && pathname === '/') {
      e.preventDefault()
      lompatHalus('#kontak')
    }
  }

  const keAtas = () => {
    const lenis = getLenis()
    if (lenis) lenis.scrollTo(0, { duration: 1.4 })
    else window.scrollTo({ top: 0, behavior: prefersReducedMotion() ? 'auto' : 'smooth' })
  }

  // muncul pelan saat footer mulai terlihat (dipasang ulang tiap pindah halaman)
  useLayoutEffect(() => {
    if (prefersReducedMotion()) return
    const ctx = gsap.context(() => {
      gsap.from('.ft-masuk', {
        y: 24,
        autoAlpha: 0,
        duration: 0.8,
        stagger: 0.07,
        ease: 'power3.out',
        scrollTrigger: { trigger: root.current, start: 'top 88%' },
      })
    }, root)
    return () => ctx.revert()
  }, [pathname])

  const sosmed = [...hubungi.sosmed, { ikon: 'whatsapp', nama: 'WhatsApp', href: hubungi.whatsapp.href }]

  return (
    <footer ref={root} className="relative overflow-hidden bg-hijau-malam text-white" aria-labelledby="ft-judul">
      <h2 id="ft-judul" className="sr-only">
        Informasi {identitas.nama}
      </h2>
      {/* cahaya hijau samar di pojok */}
      <div className="pointer-events-none absolute -left-40 -top-40 size-[520px] rounded-full bg-[radial-gradient(circle,rgba(61,107,85,.22),transparent_65%)]" />

      <div className="relative mx-auto max-w-[1360px] px-4 sm:px-8 lg:px-14">
        {/* atas: identitas */}
        <div className="flex flex-col gap-10 border-b border-white/10 pb-12 pt-16 sm:pt-20 lg:flex-row lg:items-end lg:justify-between">
          <div className="ft-masuk max-w-[34rem]">
            <Link to="/" className="inline-flex items-center gap-3" aria-label={`${identitas.nama}, ke beranda`}>
              <Logo className="size-12 text-white" title="" />
              <span className="leading-none">
                <span className="block text-[1.25rem] font-semibold tracking-[-0.01em]">{identitas.nama}</span>
                <span className="mt-1.5 block font-mono text-[0.7rem] uppercase tracking-[0.12em] text-white/55">
                  {identitas.rw} · {identitas.kelurahan} · {identitas.kota}
                </span>
              </span>
            </Link>
            <p className="mt-6 font-serif text-[1.65rem] leading-tight text-white sm:text-[1.9rem]">
              Satu desa, <em className="text-coklat-muda">satu suara.</em>
            </p>
            <p className="mt-3 text-[1rem] leading-relaxed text-white/60">
              Kampung yang guyub, resik, aman, dan melek digital. Delapan RT, satu rumah bersama.
            </p>
          </div>
        </div>

        {/* tengah: kolom tautan */}
        <div className="grid grid-cols-2 gap-x-6 gap-y-12 py-14 lg:grid-cols-4 lg:gap-x-10">
          <nav className="ft-masuk" aria-label="Jelajahi">
            <JudulKolom>Jelajahi</JudulKolom>
            <ul className="mt-5 grid gap-1">
              {navigasi.map((n) => (
                <li key={n.to}>
                  <Link to={n.to} className={TAUTAN}>
                    <span className={GARIS}>{n.label}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <nav className="ft-masuk" aria-label="Layanan warga">
            <JudulKolom>Layanan warga</JudulKolom>
            <ul className="mt-5 grid gap-1">
              {LAYANAN.map((n) => (
                <li key={n.to}>
                  <Link to={n.to} onClick={keBagian(n.to)} className={TAUTAN}>
                    <span className={GARIS}>{n.label}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className="ft-masuk col-span-2 sm:col-span-1">
            <JudulKolom>Sekretariat</JudulKolom>
            <address className="mt-5 grid gap-4 not-italic">
              <p className="text-[0.98rem] leading-relaxed text-white/70">{identitas.alamatBalai}</p>
              <p className="text-[0.98rem] leading-relaxed text-white/70">
                <span className="block font-mono text-[0.7rem] uppercase tracking-[0.12em] text-white/45">Jam layanan</span>
                {identitas.jamLayanan}
              </p>
            </address>
          </div>

          <div className="ft-masuk col-span-2 sm:col-span-1">
            <JudulKolom>Ikuti kami</JudulKolom>
            <p className="mt-5 text-[0.98rem] leading-relaxed text-white/60">Kabar kegiatan, lomba, dan kerja bakti terbaru.</p>
            <ul className="mt-5 flex flex-wrap gap-2.5">
              {sosmed.map((s) => (
                <li key={s.nama}>
                  <a
                    href={s.href}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={s.nama}
                    title={s.nama}
                    className="grid size-12 place-items-center rounded-full border border-white/15 text-white/80 transition-[background-color,border-color,color,transform] duration-300 hover:-translate-y-1 hover:border-coklat-muda hover:bg-coklat-muda hover:text-hijau-malam"
                  >
                    <Ikon nama={s.ikon} className="size-5" />
                  </a>
                </li>
              ))}
            </ul>
            <Link
              to="/hubungi"
              className="mt-6 inline-flex min-h-11 items-center gap-2 rounded-full bg-coklat-muda px-5 text-[0.95rem] font-semibold text-hijau-malam transition-colors hover:bg-coklat-pucat"
            >
              Ajak kerja sama
              <span aria-hidden="true">→</span>
            </Link>
          </div>
        </div>

        {/* bawah: hak cipta + kembali ke atas */}
        <div className="flex flex-col-reverse gap-5 border-t border-white/10 py-7 sm:flex-row sm:items-center sm:justify-between">
          <p className="font-mono text-[0.72rem] uppercase leading-relaxed tracking-[0.08em] text-white/45">
            © 2026 {identitas.nama} · {identitas.rw}. Hak cipta dilindungi.
          </p>
          <button
            type="button"
            onClick={keAtas}
            className="group inline-flex min-h-11 items-center gap-3 self-start font-mono text-[0.78rem] uppercase tracking-[0.08em] text-white/70 transition-colors hover:text-white sm:self-auto"
          >
            Kembali ke atas
            <span className="grid size-9 place-items-center rounded-full border border-white/20 transition-[transform,border-color] duration-300 group-hover:-translate-y-1 group-hover:border-white/60">
              <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M12 19V5M6 11l6-6 6 6" />
              </svg>
            </span>
          </button>
        </div>
      </div>
    </footer>
  )
}
