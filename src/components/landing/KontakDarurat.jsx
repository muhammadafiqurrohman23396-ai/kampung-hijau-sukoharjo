import { useLayoutEffect, useRef } from 'react'
import { Link } from 'react-router'
import { gsap, prefersReducedMotion } from '../../lib/gsap'
import { identitas, kontakDarurat } from '../../data/kampung'
import IlustrasiDarurat from '../kontak/IlustrasiDarurat'

/*
  Ikon telepon kecil di tombol (bentuk dari Material Icons, lisensi Apache 2.0). Gambar tiap kontak
  memakai ilustrasi sendiri di components/kontak/IlustrasiDarurat.jsx.
*/
const SILUET = {
  telepon:
    'M6.62 10.79c1.44 2.83 3.76 5.14 6.59 6.59l2.2-2.2c.27-.27.67-.36 1.02-.24 1.12.37 2.33.57 3.57.57.55 0 1 .45 1 1V20c0 .55-.45 1-1 1-9.39 0-17-7.61-17-17 0-.55.45-1 1-1h3.5c.55 0 1 .45 1 1 0 1.25.2 2.45.57 3.57.11.35.03.74-.25 1.02l-2.2 2.2z',
}

const Ikon = ({ nama, className = 'size-6' }) => (
  <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
    <path d={SILUET[nama] ?? SILUET.telepon} />
  </svg>
)

const IkonWA = ({ className = 'size-5' }) => (
  <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
    <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91C21.95 6.45 17.5 2 12.04 2zm5.8 14.03c-.24.68-1.42 1.3-1.95 1.35-.5.05-1.13.07-1.82-.11-.42-.13-.96-.31-1.65-.61-2.9-1.25-4.8-4.17-4.94-4.36-.14-.19-1.18-1.57-1.18-3s.75-2.13 1.02-2.42c.26-.29.58-.36.77-.36h.55c.18 0 .42-.07.65.5.24.58.82 2 .89 2.15.07.14.12.31.02.5-.1.19-.14.31-.29.48-.14.17-.3.38-.43.5-.14.14-.29.3-.13.59.17.29.74 1.22 1.59 1.98 1.09.97 2.01 1.27 2.3 1.41.29.14.46.12.62-.07.17-.19.72-.84.91-1.13.19-.29.38-.24.65-.14.26.1 1.68.79 1.97.94.29.14.48.21.55.33.07.12.07.69-.17 1.37z" />
  </svg>
)

// garis detak (sama dengan loader "Detak Kampung"), diulang sepanjang kartu
const DASAR = 40
const POLA = 120
const garisDetak = (jumlah) => {
  let d = `M0 ${DASAR}`
  for (let k = 0; k < jumlah; k++) {
    const x = k * POLA
    d +=
      ` H${x + 18} L${x + 24} ${DASAR - 6} L${x + 30} ${DASAR} H${x + 40} L${x + 46} ${DASAR + 10}` +
      ` L${x + 54} ${DASAR - 30} L${x + 62} ${DASAR + 18} L${x + 68} ${DASAR} H${x + 76}` +
      ` L${x + 82} ${DASAR - 22} L${x + 89} ${DASAR + 14} L${x + 95} ${DASAR} H${x + POLA}`
  }
  return d
}
const JALUR_DETAK = garisDetak(5)

const luar = (href) => href.startsWith('http')
const atributTautan = (href) => (luar(href) ? { target: '_blank', rel: 'noreferrer' } : {})

/** Kartu merah besar untuk 112, dengan garis detak yang terus berdenyut. */
function KartuUtama({ k }) {
  return (
    <div className="kd-utama relative overflow-hidden rounded-[28px] bg-darurat p-6 text-white shadow-[0_30px_70px_-34px_rgba(176,68,44,.9)] sm:p-8">
      <div className="flex items-center justify-between gap-4">
        <span className="inline-flex items-center gap-2.5 font-mono text-[0.78rem] uppercase tracking-[0.06em]">
          <span className="relative flex size-2.5">
            <span className="absolute inline-flex size-full animate-ping rounded-full bg-white/80" />
            <span className="relative inline-flex size-2.5 rounded-full bg-white" />
          </span>
          Siaga 24 jam
        </span>
        <span className="font-mono text-[0.72rem] uppercase tracking-[0.06em] text-white/75">Gratis dari HP mana pun</span>
      </div>

      <p className="mt-6 font-display text-[4.5rem] font-semibold leading-none tracking-[-0.01em] tabular-nums sm:text-[5.25rem]">{k.nomor}</p>
      <h3 className="mt-2 text-lg font-semibold sm:text-xl">{k.judul}</h3>

      {/* garis detak */}
      <svg viewBox={`0 0 ${POLA * 5} 80`} preserveAspectRatio="none" className="-mx-6 mt-4 h-14 w-[calc(100%+3rem)] sm:-mx-8 sm:w-[calc(100%+4rem)]" aria-hidden="true">
        <path d={JALUR_DETAK} fill="none" stroke="#fff" strokeOpacity=".28" strokeWidth="1.5" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
        <path
          d={JALUR_DETAK}
          pathLength="1000"
          fill="none"
          stroke="#fff"
          strokeWidth="2.5"
          strokeLinejoin="round"
          strokeLinecap="round"
          strokeDasharray="160 840"
          vectorEffect="non-scaling-stroke"
          className="animate-[detak-jalan_2.8s_linear_infinite] [filter:drop-shadow(0_0_6px_rgba(255,255,255,.7))]"
        />
      </svg>

      <p className="mt-3 max-w-[30rem] text-[1.02rem] leading-relaxed text-white/90">{k.isi}</p>

      <a
        href={k.href}
        className="group mt-6 inline-flex h-14 items-center gap-3 rounded-full bg-white pl-2 pr-6 text-[1.05rem] font-semibold text-darurat transition-transform hover:scale-[1.02] active:scale-[0.98]"
      >
        <span className="grid size-10 place-items-center rounded-full bg-darurat text-white">
          <Ikon nama="telepon" className="size-5 origin-center animate-[dering_2.6s_ease-in-out_infinite]" />
        </span>
        {k.tautan}
      </a>
    </div>
  )
}

/** Satu baris kontak: seluruh baris bisa ditekan (target sentuh besar untuk warga sepuh). */
function BarisKontak({ k }) {
  const wa = luar(k.href)
  const label = wa ? k.tautan : `${k.tautan}, nomor ${k.nomor}`
  return (
    <li className="kd-baris">
      <a
        href={k.href}
        {...atributTautan(k.href)}
        aria-label={`${k.judul}. ${label}`}
        className="group flex items-start gap-4 rounded-[20px] border border-white/10 bg-white/[0.04] p-4 transition-colors duration-300 hover:border-white/25 hover:bg-white/[0.08] sm:items-center sm:gap-5 sm:p-5"
      >
        <span className="kd-ilustrasi block size-16 shrink-0 overflow-hidden rounded-full ring-2 ring-white/10 transition-[box-shadow,transform] duration-300 group-hover:-translate-y-0.5 group-hover:ring-coklat-muda sm:size-[72px]">
          <IlustrasiDarurat nama={k.ikon} className="size-full" />
        </span>

        <span className="min-w-0 flex-1">
          <span className="block text-[1.08rem] font-semibold leading-snug text-white sm:text-[1.15rem]">{k.judul}</span>
          <span className="mt-1 block text-[0.95rem] leading-snug text-krem/65">{k.isi}</span>
          {/* HP: nomor di bawah keterangan */}
          <span className="mt-3 inline-flex h-10 items-center gap-2 rounded-full bg-coklat-muda px-4 font-mono text-[0.88rem] font-medium text-ink sm:hidden">
            {wa ? <IkonWA className="size-4" /> : <Ikon nama="telepon" className="size-4" />}
            {wa ? 'Chat WhatsApp' : k.nomor}
          </span>
        </span>

        {/* layar lebar: nomor + tombol bulat di kanan */}
        <span className="hidden shrink-0 items-center gap-4 sm:flex">
          <span className="font-mono text-[1rem] text-krem/85">{k.nomor}</span>
          <span className="grid size-12 place-items-center rounded-full border border-white/20 text-white transition-all duration-300 group-hover:border-coklat-muda group-hover:bg-coklat-muda group-hover:text-ink">
            {wa ? (
              <IkonWA className="size-5" />
            ) : (
              <Ikon nama="telepon" className="size-5 transition-transform duration-300 group-hover:rotate-[-14deg]" />
            )}
          </span>
        </span>
      </a>
    </li>
  )
}

function Kelompok({ judul, isi }) {
  return (
    <div>
      <p className="kd-baris mb-3 font-mono text-[0.78rem] uppercase tracking-[0.08em] text-krem/50">{judul}</p>
      <ul className="grid gap-3">
        {isi.map((k) => (
          <BarisKontak key={k.judul} k={k} />
        ))}
      </ul>
    </div>
  )
}

/**
 * Kontak Darurat + penutup halaman.
 * Kiri: judul dan kartu merah 112 dengan garis detak (menyambung ke loader "Detak Kampung").
 * Kanan: daftar nomor layanan kota dan kampung yang bisa langsung ditekan.
 * Bawah: panel foto "Satu desa, satu suara" sebagai pamitan.
 */
export default function KontakDarurat() {
  const root = useRef(null)
  const utama = kontakDarurat.find((k) => k.kelompok === 'utama') ?? kontakDarurat[0]
  const kota = kontakDarurat.filter((k) => k.kelompok === 'kota')
  const kampung = kontakDarurat.filter((k) => k.kelompok === 'kampung')

  useLayoutEffect(() => {
    if (prefersReducedMotion()) return
    const ctx = gsap.context(() => {
      gsap.from('.kd-judul > *', {
        y: 28,
        autoAlpha: 0,
        duration: 0.9,
        stagger: 0.1,
        ease: 'power3.out',
        scrollTrigger: { trigger: '.kd-judul', start: 'top 80%' },
      })
      gsap.from('.kd-utama', {
        y: 50,
        autoAlpha: 0,
        duration: 1,
        ease: 'power3.out',
        scrollTrigger: { trigger: '.kd-utama', start: 'top 85%' },
      })
      gsap.utils.toArray('.kd-baris').forEach((el) => {
        gsap.from(el, {
          y: 30,
          autoAlpha: 0,
          duration: 0.8,
          ease: 'power3.out',
          scrollTrigger: { trigger: el, start: 'top 90%' },
        })
      })
      // panel penutup: foto terbuka dari tengah, lalu teksnya naik
      gsap.from('.kd-panel', {
        clipPath: 'inset(10% 6% 10% 6% round 28px)',
        duration: 1.4,
        ease: 'power3.out',
        scrollTrigger: { trigger: '.kd-panel', start: 'top 80%' },
      })
      gsap.fromTo(
        '.kd-panel-foto',
        { scale: 1.14, yPercent: -5 },
        {
          scale: 1.14,
          yPercent: 5,
          ease: 'none',
          scrollTrigger: { trigger: '.kd-panel', start: 'top bottom', end: 'bottom top', scrub: true },
        }
      )
      gsap.from('.kd-panel-isi > *', {
        y: 30,
        autoAlpha: 0,
        duration: 0.9,
        stagger: 0.1,
        ease: 'power3.out',
        scrollTrigger: { trigger: '.kd-panel', start: 'top 60%' },
      })
    }, root)
    return () => ctx.revert()
  }, [])

  return (
    <section id="kontak" ref={root} className="grain overflow-hidden bg-hutan-tua text-krem" aria-labelledby="kontak-judul">
      <div className="mx-auto max-w-[1360px] px-4 pb-16 pt-20 sm:px-8 sm:pb-24 sm:pt-28">
        <div className="grid gap-12 lg:grid-cols-[minmax(0,0.92fr)_minmax(0,1.08fr)] lg:gap-16 xl:gap-24">
          {/* kiri: judul + 112 */}
          <div>
            <div className="kd-judul">
              <p className="font-mono text-sm uppercase tracking-[0.06em] text-krem/55">[ Kontak darurat ]</p>
              <h2 id="kontak-judul" className="mt-4 font-serif text-[clamp(2.1rem,3.8vw,3.3rem)] font-medium leading-[1.04] text-white">
                Butuh bantuan <em className="text-coklat-muda">sekarang?</em>
              </h2>
              <p className="mt-4 max-w-[30rem] text-[1.05rem] leading-relaxed text-krem/70">
                Tenang dulu, lalu tekan salah satu nomor di bawah. Semua bisa langsung ditelepon dari HP.
              </p>
            </div>
            <div className="mt-8">
              <KartuUtama k={utama} />
            </div>
          </div>

          {/* kanan: daftar nomor */}
          <div className="grid content-start gap-10 lg:pt-2">
            <Kelompok judul="Layanan kota" isi={kota} />
            <Kelompok judul="Di kampung" isi={kampung} />
          </div>
        </div>

        {/* panel penutup */}
        {/* HP/tablet: foto di atas, teks di bawah. Layar lebar: teks di atas foto penuh. */}
        <div className="kd-panel relative mt-20 overflow-hidden rounded-[28px] bg-hijau-gelap sm:mt-28">
          <div className="relative h-[230px] overflow-hidden sm:h-[320px] lg:absolute lg:inset-0 lg:h-auto">
            <img
              src="/img/kolaborasi.jpg"
              alt=""
              loading="lazy"
              decoding="async"
              className="kd-panel-foto absolute inset-0 size-full object-cover object-[64%_45%] lg:object-[50%_45%]"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-hijau-gelap via-transparent to-transparent lg:bg-gradient-to-r lg:from-black/80 lg:via-black/45 lg:to-black/10" />
          </div>

          <div className="relative flex flex-col gap-8 px-6 pb-6 sm:px-10 sm:pb-10 lg:min-h-[540px] lg:flex-row lg:items-end lg:justify-between lg:p-14">
            <div className="kd-panel-isi max-w-[36rem]">
              <p className="font-mono text-sm uppercase tracking-[0.06em] text-krem/70">[ Mari berkolaborasi ]</p>
              <h2 className="mt-4 font-serif text-[clamp(2.05rem,3.7vw,3.2rem)] font-medium leading-[1.04] text-white">
                Tumbuh lebih jauh, <em className="whitespace-nowrap text-coklat-muda">bersama-sama.</em>
              </h2>
              <p className="mt-4 text-[1.05rem] leading-relaxed text-krem/85">
                Kampung lain, kampus, komunitas, atau UMKM yang ingin belajar dan bekerja sama dengan Kampung Hijau? Pintu balai kami selalu terbuka.
              </p>
              <div className="mt-7 flex flex-wrap gap-3">
                <Link
                  to="/hubungi"
                  className="inline-flex h-12 items-center gap-2 rounded-full bg-coklat-muda px-6 font-semibold text-ink transition-transform hover:scale-[1.03] active:scale-[0.98]"
                >
                  Hubungi kami
                  <span aria-hidden="true">→</span>
                </Link>
                <Link
                  to="/masuk"
                  className="inline-flex h-12 items-center rounded-full border border-white/40 px-6 font-semibold text-white transition-colors hover:bg-white hover:text-ink"
                >
                  Lapor warga
                </Link>
              </div>
            </div>

            <dl className="kd-panel-isi grid w-full gap-4 rounded-[20px] bg-black/35 p-5 text-sm backdrop-blur-md sm:grid-cols-2 lg:w-[340px] lg:grid-cols-1">
              <div>
                <dt className="font-mono text-[0.72rem] uppercase tracking-[0.08em] text-krem/55">Balai RW</dt>
                <dd className="mt-1 leading-relaxed text-white">{identitas.alamatBalai}</dd>
              </div>
              <div>
                <dt className="font-mono text-[0.72rem] uppercase tracking-[0.08em] text-krem/55">Jam layanan</dt>
                <dd className="mt-1 leading-relaxed text-white">{identitas.jamLayanan}</dd>
              </div>
            </dl>
          </div>
        </div>
      </div>
    </section>
  )
}
