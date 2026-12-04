import { Link } from 'react-router'
import { Logo, LogoMark } from '../ui'

/*
  Tata letak layar autentikasi (Figma A1–A4 / DA1–DA3).
  Desktop: panel hijau tua di kiri (logo, judul, isi tambahan), formulir di kanan.
  HP: kepala hijau tua berisi logo (atau video ilustrasi bila kiriPenuh), lalu lembar putih membulat berisi formulir.
*/
export default function TataLetakAuth({ kiri, kiriPenuh, children, kepalaHp = true, lebarKiri = 'lg:w-[44%]', lebarIsi = 'max-w-[420px] lg:max-w-[460px]', lebarKonten = 'max-w-[32rem]' }) {
  return (
    <main className="min-h-svh bg-abu-50 text-abu-900 lg:flex">
      {/* video ilustrasi: kepala halaman di HP, panel kiri penuh di laptop (satu elemen yang sama) */}
      {kiriPenuh && (
        <aside className={`relative h-[62svh] min-h-[440px] max-h-[620px] overflow-hidden bg-hijau-malam text-white lg:sticky lg:top-0 lg:h-svh lg:max-h-none lg:min-h-0 ${lebarKiri}`}>
          {kiriPenuh}
          <Link to="/" aria-label="Kembali ke website Kampung Hijau" className="absolute left-6 top-6 z-20 lg:left-10 lg:top-9 xl:left-12 xl:top-10">
            <Logo terang sub="Sistem Informasi Pengaduan Warga" />
          </Link>
        </aside>
      )}

      {/* panel kiri (desktop) */}
      {!kiriPenuh && (
      <aside className={`relative hidden overflow-hidden bg-hijau text-white lg:flex lg:flex-col lg:justify-between lg:p-14 xl:p-16 ${lebarKiri}`}>
        <div className="pointer-events-none absolute -bottom-40 -right-40 size-[520px] rounded-full bg-[radial-gradient(circle,rgba(212,174,135,.16),transparent_65%)]" />
        <Link to="/" aria-label="Kembali ke website Kampung Hijau">
          <Logo terang sub="Sistem Informasi Pengaduan Warga" />
        </Link>
        <div className={`relative ${lebarKonten}`}>{kiri}</div>
        <p className="relative text-sm text-white/70">Kampung Hijau Sukoharjo · Pengurus RW 05 · 2026</p>
      </aside>
      )}

      {/* kepala (HP) */}
      {kepalaHp && !kiriPenuh && (
        <div className="bg-hijau px-6 pb-14 pt-10 text-white lg:hidden">
          <Link to="/" aria-label="Kembali ke website Kampung Hijau" className="inline-block">
            <LogoMark terang className="h-14 w-12" />
          </Link>
          <p className="mt-5 text-2xl font-bold">SIPEWA</p>
          <p className="mt-1 text-[0.95rem] leading-relaxed text-white/80">
            Sistem Informasi Pengaduan Warga RW 05, Kampung Hijau Sukoharjo
          </p>
        </div>
      )}

      {/* isi */}
      <section
        className={`relative flex flex-1 justify-center px-6 pb-12 lg:items-center lg:px-12 lg:py-16 ${
          kepalaHp || kiriPenuh ? 'z-10 -mt-8 rounded-t-[28px] bg-abu-50 pt-8 lg:mt-0 lg:rounded-none' : 'pt-8'
        }`}
      >
        <div className={`w-full ${lebarIsi}`}>{children}</div>
      </section>
    </main>
  )
}
