import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router'
import { identitas, navigasi } from '../data/kampung'
import Logo from './brand/Logo'
import { lompatHalus } from '../lib/lompat'

/*
  Header utama (referensi: wearestokt.com).
  Kotak kaca gelap melayang di atas, selalu terlihat di semua halaman (tidak pernah hilang).
  Kiri: logo + nama. Tengah: menu. Kanan: tombol Darurat + Lapor Warga.
  Layar < lg: logo, tombol Lapor, dan tombol menu yang membuka daftar di dalam kotak yang sama.
*/

const IkonTelepon = () => (
  <svg viewBox="0 0 24 24" className="size-4" fill="currentColor" aria-hidden="true">
    <path d="M6.62 10.79c1.44 2.83 3.76 5.14 6.59 6.59l2.2-2.2c.27-.27.67-.36 1.02-.24 1.12.37 2.33.57 3.57.57.55 0 1 .45 1 1V20c0 .55-.45 1-1 1-9.39 0-17-7.61-17-17 0-.55.45-1 1-1h3.5c.55 0 1 .45 1 1 0 1.25.2 2.45.57 3.57.11.35.03.74-.25 1.02l-2.2 2.2z" />
  </svg>
)
const IkonPanah = () => (
  <svg viewBox="0 0 24 24" className="size-3.5" fill="currentColor" aria-hidden="true">
    <path d="M8 4l10 8-10 8z" />
  </svg>
)

const PIL = 'h-11 items-center gap-2 whitespace-nowrap rounded-lg bg-gading px-4 font-mono text-[0.8rem] font-medium uppercase tracking-[0.02em] text-ink transition-colors hover:bg-white'

export default function HeaderUtama() {
  const { pathname, search } = useLocation()
  const [buka, setBuka] = useState(false)

  // tutup menu HP saat pindah halaman atau menekan Escape
  useEffect(() => setBuka(false), [pathname, search])
  useEffect(() => {
    if (!buka) return
    const esc = (e) => e.key === 'Escape' && setBuka(false)
    window.addEventListener('keydown', esc)
    return () => window.removeEventListener('keydown', esc)
  }, [buka])

  // sudah di beranda: langsung pindah ke Kontak Darurat (tanpa menggulir melewati bagian lain)
  const keDarurat = (e) => {
    setBuka(false)
    if (pathname !== '/') return
    e.preventDefault()
    lompatHalus('#kontak')
  }

  const aktif = (to) => {
    const [jalur, kueri = ''] = to.split('?')
    if (kueri) return pathname === jalur && search.includes(kueri)
    if (jalur === '/kabar') return pathname.startsWith('/kabar')
    return pathname === jalur
  }

  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-[60] p-3 lg:p-4">
      <div className="pointer-events-auto mx-auto rounded-[10px] bg-[rgba(14,29,23,0.55)] text-gading shadow-[0_10px_30px_-18px_rgba(0,0,0,.6)] backdrop-blur-[15px]">
        <div className="grid h-16 grid-cols-[1fr_auto] items-center gap-4 px-3 sm:px-5 lg:h-[78px] lg:grid-cols-[1fr_auto_1fr] lg:px-6">
          {/* kiri: logo */}
          <Link to="/" className="flex items-center gap-2.5 justify-self-start" aria-label={`${identitas.nama}, ke beranda`}>
            <Logo className="size-9 text-white lg:size-10" title="" />
            <span className="whitespace-nowrap leading-none">
              <span className="block text-[1.05rem] font-semibold tracking-[-0.01em] text-white lg:text-[1.15rem]">{identitas.namaPendek}</span>
              <span className="mt-1 block font-mono text-[0.62rem] uppercase tracking-[0.12em] text-white/60">Sukoharjo · {identitas.rw}</span>
            </span>
          </Link>

          {/* tengah: menu (layar lebar) */}
          <nav aria-label="Menu utama" className="hidden lg:block">
            <ul className="flex items-center gap-9 xl:gap-11">
              {navigasi.map((n) => {
                const pilih = aktif(n.to)
                return (
                  <li key={n.to}>
                    <Link
                      to={n.to}
                      aria-current={pilih ? 'page' : undefined}
                      className={`font-mono text-[1.02rem] uppercase tracking-[0.01em] transition-colors ${
                        pilih ? 'text-white underline decoration-coklat-muda decoration-2 underline-offset-[10px]' : 'text-white/75 hover:text-white'
                      }`}
                    >
                      {n.label}
                    </Link>
                  </li>
                )
              })}
            </ul>
          </nav>

          {/* kanan: tombol */}
          <div className="flex items-center gap-2 justify-self-end">
            <Link to="/#kontak" onClick={keDarurat} className={`${PIL} hidden lg:inline-flex`}>
              <IkonTelepon />
              Darurat
            </Link>
            <Link to="/masuk" className={`${PIL} hidden sm:inline-flex`}>
              Lapor warga
              <IkonPanah />
            </Link>
            <button
              type="button"
              onClick={() => setBuka((b) => !b)}
              aria-expanded={buka}
              aria-controls="menu-hp"
              aria-label={buka ? 'Tutup menu' : 'Buka menu'}
              className="grid size-11 place-items-center rounded-lg text-white lg:hidden"
            >
              <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
                {buka ? <path d="M6 6l12 12M18 6 6 18" /> : <path d="M4 8h16M4 16h16" />}
              </svg>
            </button>
          </div>
        </div>

        {/* menu HP: terbuka di dalam kotak yang sama */}
        <div
          id="menu-hp"
          className={`grid transition-[grid-template-rows] duration-300 ease-out lg:hidden ${buka ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'}`}
        >
          <div className="overflow-hidden">
            <nav aria-label="Menu utama" className="border-t border-white/15 px-3 pb-4 pt-2 sm:px-5">
              <ul>
                {navigasi.map((n) => (
                  <li key={n.to}>
                    <Link
                      to={n.to}
                      tabIndex={buka ? 0 : -1}
                      aria-current={aktif(n.to) ? 'page' : undefined}
                      className={`flex min-h-14 items-center border-b border-white/10 font-mono text-[1.3rem] uppercase ${
                        aktif(n.to) ? 'text-white' : 'text-white/75'
                      }`}
                    >
                      {n.label}
                    </Link>
                  </li>
                ))}
              </ul>
              <div className="mt-4 grid grid-cols-2 gap-2">
                <Link to="/#kontak" onClick={keDarurat} tabIndex={buka ? 0 : -1} className={`${PIL} inline-flex justify-center`}>
                  <IkonTelepon />
                  Darurat
                </Link>
                <Link to="/masuk" tabIndex={buka ? 0 : -1} className={`${PIL} inline-flex justify-center`}>
                  Lapor warga
                  <IkonPanah />
                </Link>
              </div>
            </nav>
          </div>
        </div>
      </div>
    </header>
  )
}
