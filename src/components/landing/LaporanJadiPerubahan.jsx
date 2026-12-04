import { useLayoutEffect, useRef } from 'react'
import { gsap, prefersReducedMotion } from '../../lib/gsap'
import { ulasanWarga } from '../../data/kampung'

// jarak turun tiap kartu supaya deretnya naik-turun seperti referensi (wearestokt.com)
const TURUN = [
  'pt-0',
  'pt-[110px] sm:pt-[214px]',
  'pt-0',
  'pt-[40px] sm:pt-[70px]',
  'pt-[80px] sm:pt-[150px]',
  'pt-[20px] sm:pt-[30px]',
]

const TandaKutip = () => (
  <svg viewBox="0 0 54 40" className="h-9 w-12 shrink-0 text-hijau-sedang" fill="currentColor" aria-hidden="true">
    <path d="M0 40V24.6C0 10.8 6.6 2.6 19.8 0l2.6 5.4C15.6 7.4 12 11.4 11.4 17.6H21V40H0Zm30.6 0V24.6C30.6 10.8 37.2 2.6 50.4 0L53 5.4c-6.8 2-10.4 6-11 12.2h9.6V40h-21Z" />
  </svg>
)

function KartuUlasan({ u }) {
  return (
    <figure className="w-[300px] rounded-[14px] bg-hijau-gelap p-7 text-gading sm:w-[370px] sm:p-8">
      <blockquote className="text-[1.06rem] leading-[1.35] tracking-[-0.01em] sm:text-[1.125rem]">{u.kutipan}</blockquote>
      <figcaption className="mt-8 flex items-center gap-4">
        <img src={u.foto} alt="" loading="lazy" decoding="async" className="size-[46px] shrink-0 rounded-full object-cover" />
        <div className="min-w-0">
          <p className="text-base tracking-[-0.02em]">{u.nama}</p>
          {u.peran.map((p) => (
            <p key={p} className="mt-1 font-mono text-[0.68rem] uppercase leading-[1.3] tracking-[0.02em] text-susu-tua">
              {p}
            </p>
          ))}
        </div>
        <span className="ml-auto self-end">
          <TandaKutip />
        </span>
      </figcaption>
    </figure>
  )
}

/**
 * Dari Laporan Jadi Perubahan (referensi: bagian testimoni wearestokt.com).
 * Enam ulasan warga di kartu hitam, berderet naik-turun dan bergeser pelan ke kiri tanpa henti.
 * Terus berjalan walau kursor di atasnya; bila "kurangi gerak" aktif, deret bisa digeser manual.
 */
export default function LaporanJadiPerubahan() {
  const root = useRef(null)

  useLayoutEffect(() => {
    if (prefersReducedMotion()) return
    const ctx = gsap.context(() => {
      gsap.from('.ljp-judul > *', {
        y: 28,
        autoAlpha: 0,
        duration: 0.9,
        stagger: 0.1,
        ease: 'power3.out',
        scrollTrigger: { trigger: root.current, start: 'top 70%' },
      })
    }, root)
    return () => ctx.revert()
  }, [])

  return (
    <section id="laporan" ref={root} className="overflow-hidden bg-gading py-20 text-ink sm:py-28" aria-labelledby="ljp-judul">
      <div className="ljp-judul flex flex-col items-center px-4 text-center">
        <p className="font-mono text-sm uppercase tracking-[0.06em] text-ink/55 sm:text-base">[ Kata warga ]</p>
        <h2 id="ljp-judul" className="mt-4 font-serif text-[clamp(2.1rem,4.4vw,3.7rem)] font-medium leading-[1.06] tracking-[-0.01em]">
          Dari laporan jadi perubahan<span className="text-coklat">*</span>
        </h2>
        <p className="mt-4 font-mono text-sm uppercase tracking-[0.06em] text-coklat sm:text-base">*Dengar langsung dari mereka</p>
      </div>

      {/* deret kartu: daftar digandakan supaya geserannya menyambung tanpa jeda */}
      <div className="mt-14 motion-reduce:overflow-x-auto sm:mt-20">
        <ul className="flex w-max items-start animate-[geser-kiri_60s_linear_infinite] motion-reduce:animate-none">
          {[...ulasanWarga, ...ulasanWarga].map((u, i) => (
            <li key={i} aria-hidden={i >= ulasanWarga.length} className={`shrink-0 pr-5 sm:pr-[30px] ${TURUN[i % TURUN.length]}`}>
              <KartuUlasan u={u} />
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
