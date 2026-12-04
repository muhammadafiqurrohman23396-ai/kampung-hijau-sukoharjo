import { useLayoutEffect, useRef, useState } from 'react'
import { Link } from 'react-router'
import { gsap, ScrollTrigger, prefersReducedMotion } from '../../lib/gsap'
import { sejarah } from '../../data/kampung'
import TokohSejarah, { aturPose } from '../brand/TokohSejarah'

/** Foto zaman; bila file belum ada, tampil latar sepia sementara. */
function FotoZaman({ item }) {
  const [gagal, setGagal] = useState(false)
  if (gagal) {
    return (
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_30%_25%,#cdb48d,#7d6446)]">
        <p className="absolute right-3 top-3 font-sans text-[0.68rem] font-bold uppercase tracking-[0.14em] text-white/50">
          Foto menyusul
        </p>
      </div>
    )
  }
  return (
    <img
      src={item.foto}
      alt={`Suasana kampung tahun ${item.tahun}: ${item.judul}`}
      loading="lazy"
      decoding="async"
      onError={() => setGagal(true)}
      className="absolute inset-0 size-full object-cover"
    />
  )
}

/** Tombol ke halaman Tentang Kampung, muncul setelah stickman sampai di zaman terakhir. */
function TombolLanjut({ tampil, className = '' }) {
  return (
    <Link
      to="/tentang"
      tabIndex={tampil ? 0 : -1}
      aria-hidden={!tampil}
      className={`h-12 items-center gap-2 whitespace-nowrap rounded-full bg-hutan pl-5 pr-4 text-[0.95rem] font-semibold text-white shadow-[0_12px_28px_-12px_rgba(31,61,48,.7)] transition-[opacity,scale,background-color] duration-500 ease-out hover:bg-hutan-tua sm:h-14 sm:pl-6 sm:pr-5 sm:text-base ${className} ${
        tampil ? 'pointer-events-auto scale-100 opacity-100' : 'pointer-events-none scale-90 opacity-0'
      }`}
    >
      Kenali kampung kami
      <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
        <path d="M5 12h14M13 6l6 6-6 6" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </Link>
  )
}

/**
 * Sejarah Kampung.
 * Atas: garis tahun. Tengah: empat kotak foto dengan teks di atas foto.
 * Bawah: stickman berjalan di garis tanah. Kotak yang sedang didatangi stickman melebar
 * (teksnya ikut membesar), tiga kotak lain menyempit. Semua digerakkan scroll.
 */
export default function SejarahKampung() {
  const root = useRef(null)
  const panggung = useRef(null)
  const baris = useRef(null)
  const wadahTokoh = useRef(null)
  const isiGaris = useRef(null)
  const rig = useRef({})
  const zamanRef = useRef(0)
  const [zaman, setZaman] = useState(0)
  const selesaiRef = useRef(false)
  const [selesai, setSelesai] = useState(false) // stickman sudah sampai di zaman terakhir
  const n = sejarah.length

  useLayoutEffect(() => {
    const reduce = prefersReducedMotion()
    const ctx = gsap.context(() => {
      const kartu = gsap.utils.toArray('.sj-kartu')
      const sel = gsap.utils.toArray('.sj-sel')
      const redup = gsap.utils.toArray('.sj-redup')
      const titik = gsap.utils.toArray('.sj-titik')

      gsap.set('.tk-barang', { autoAlpha: 0 })
      gsap.set(`.tk-${sejarah[0].tokoh}`, { autoAlpha: 1 })
      let arah = 1

      const atur = (p) => {
        const pos = p * (n - 1)
        const besar = window.innerWidth < 640 ? 5 : 3.2

        // lebar kotak: yang didatangi melebar, yang lain menyempit (mulus mengikuti scroll)
        kartu.forEach((k, i) => {
          const dekat = Math.max(0, 1 - Math.abs(i - pos))
          const tumbuh = 1 + (besar - 1) * dekat
          gsap.set([k, sel[i]], { flexGrow: tumbuh })
          gsap.set(redup[i], { opacity: (1 - dekat) * 0.45 })
          gsap.set(titik[i], { scale: 1 + dekat * 0.5 })
        })

        // posisi tengah tiap kotak (dibaca setelah lebar berubah)
        const tengah = kartu.map((k) => k.offsetLeft + k.offsetWidth / 2)
        const i = Math.min(Math.floor(pos), n - 2)
        const t = pos - i
        const x = tengah[i] + (tengah[i + 1] - tengah[i]) * t

        gsap.set(wadahTokoh.current, { x: x - wadahTokoh.current.offsetWidth / 2 })
        gsap.set(isiGaris.current, { left: tengah[0], width: Math.max(0, x - tengah[0]) })

        // langkah kaki: kelipatan π di setiap kotak supaya berdiri tegak saat berhenti
        const setengahLangkah = Math.max(2, Math.round(baris.current.offsetWidth / n / 70))
        const fase = reduce ? 0 : pos * setengahLangkah * Math.PI
        const idx = Math.round(pos)
        aturPose(rig.current, fase, sejarah[idx].tokoh)

        // tombol "Kenali kampung kami" muncul begitu stickman berhenti di zaman terakhir
        const akhir = p > 0.985
        if (akhir !== selesaiRef.current) {
          selesaiRef.current = akhir
          setSelesai(akhir)
        }

        if (idx !== zamanRef.current) {
          const lama = sejarah[zamanRef.current].tokoh
          const baru = sejarah[idx].tokoh
          zamanRef.current = idx
          setZaman(idx)
          gsap.to(`.tk-${lama}`, { autoAlpha: 0, scale: 0.4, duration: 0.2, transformOrigin: '50% 50%', overwrite: true })
          gsap.fromTo(
            `.tk-${baru}`,
            { autoAlpha: 0, scale: 0.4 },
            { autoAlpha: 1, scale: 1, duration: 0.45, ease: 'back.out(2.2)', transformOrigin: '50% 50%', overwrite: true }
          )
          if (!reduce)
            gsap.fromTo(
              wadahTokoh.current.firstChild,
              { y: 0 },
              { y: -14, duration: 0.18, yoyo: true, repeat: 1, ease: 'power2.out' }
            )
        }
      }
      atur(0)

      ScrollTrigger.create({
        trigger: panggung.current,
        start: 'top top',
        end: () => `+=${window.innerHeight * (n - 1) * 0.9}`,
        pin: true,
        anticipatePin: 1,
        invalidateOnRefresh: true,
        scrub: reduce ? true : 0.5,
        snap: reduce
          ? false
          : { snapTo: 1 / (n - 1), duration: { min: 0.4, max: 0.9 }, delay: 0.08, ease: 'power1.inOut' },
        onUpdate: (self) => {
          // tokoh menghadap arah jalannya (berbalik saat scroll ke atas)
          if (self.direction !== arah && !reduce) {
            arah = self.direction
            gsap.set(wadahTokoh.current.firstChild, { scaleX: arah, transformOrigin: '50% 50%' })
          }
          atur(self.progress)
        },
        onRefresh: (self) => atur(self.progress),
      })

      if (reduce) return
      gsap.from('.sj-masuk', {
        y: 28,
        autoAlpha: 0,
        duration: 0.9,
        stagger: 0.1,
        ease: 'power3.out',
        scrollTrigger: { trigger: root.current, start: 'top 70%' },
      })
    }, root)
    return () => ctx.revert()
  }, [n])

  return (
    <section id="sejarah" ref={root} className="bg-kertas text-ink" aria-labelledby="sj-judul">
      <div
        ref={panggung}
        className="mx-auto flex h-svh max-w-[1280px] flex-col px-4 pb-5 pt-[84px] sm:px-8 sm:pb-8 lg:pt-[108px]"
      >
        {/* kepala bagian */}
        <div className="sj-masuk shrink-0">
          <p className="font-sans text-xs font-bold uppercase tracking-[0.18em] text-hutan/70">Sejarah Kampung</p>
          <h2 id="sj-judul" className="mt-2 font-serif text-[1.7rem] leading-tight text-hutan sm:text-[2.2rem]">
            Dari rawa menjadi kampung hijau
          </h2>
        </div>

        <div ref={baris} className="relative mt-5 flex min-h-0 flex-1 flex-col justify-center sm:mt-6">
          {/* ===== garis tahun (atas) ===== */}
          <div className="sj-masuk relative shrink-0" aria-hidden="true">
            <div className="flex gap-2 sm:gap-3">
              {sejarah.map((z, i) => (
                <div key={z.tahun} className="sj-sel flex min-w-0 flex-col items-center" style={{ flexGrow: i === 0 ? 3.2 : 1, flexBasis: 0 }}>
                  <span
                    className={`font-display text-sm font-semibold tracking-[0.12em] transition-colors duration-300 sm:text-base ${
                      i === zaman ? 'text-hutan' : 'text-hutan/40'
                    }`}
                  >
                    {z.tahun}
                  </span>
                  <span
                    className={`sj-titik relative z-10 mt-2 block size-[11px] rounded-full border-[3px] transition-colors duration-300 ${
                      i <= zaman ? 'border-hutan bg-hutan' : 'border-hutan/30 bg-kertas'
                    }`}
                  />
                </div>
              ))}
            </div>
            <div className="absolute inset-x-0 bottom-[4px] h-[3px] rounded-full bg-hutan/15" />
            <div ref={isiGaris} className="absolute bottom-[4px] h-[3px] w-0 rounded-full bg-hutan" />
          </div>

          {/* ===== empat kotak foto ===== */}
          <div className="sj-masuk mt-4 flex max-h-[420px] min-h-[150px] flex-1 gap-2 sm:mt-5 sm:max-h-[460px] sm:gap-3">
            {sejarah.map((z, i) => {
              const pilih = i === zaman
              return (
                <article
                  key={z.tahun}
                  className="sj-kartu relative min-w-0 overflow-hidden rounded-2xl bg-hutan/10 shadow-[0_18px_40px_-22px_rgba(20,42,33,.5)]"
                  style={{ flexGrow: i === 0 ? 3.2 : 1, flexBasis: 0 }}
                  aria-current={pilih ? 'step' : undefined}
                >
                  <FotoZaman item={z} />
                  {/* gelap bawah agar teks selalu terbaca */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/60 to-black/10" />
                  {/* peredup kotak yang tidak aktif */}
                  <div className="sj-redup absolute inset-0 bg-black opacity-0" />

                  <div className={`absolute inset-x-0 bottom-0 text-white sm:p-5 lg:p-6 ${pilih ? 'p-3' : 'p-2'}`}>
                    <p
                      className={`font-display font-semibold tracking-[0.18em] transition-all duration-500 ${
                        pilih
                          ? 'text-sm text-coklat-muda sm:text-base'
                          : 'mx-auto rotate-180 text-xs text-white/85 [writing-mode:vertical-rl] sm:mx-0 sm:rotate-0 sm:text-sm sm:[writing-mode:horizontal-tb]'
                      }`}
                    >
                      {z.tahun}
                    </p>
                    <h3
                      className={`font-serif leading-[1.1] transition-all duration-500 [text-shadow:0_2px_14px_rgba(0,0,0,.45)] ${
                        pilih
                          ? 'mt-1 text-[1.6rem] sm:text-[2.1rem] lg:text-[2.6rem]'
                          : 'mt-1 hidden text-base sm:line-clamp-2 lg:text-lg'
                      }`}
                    >
                      {z.judul}
                    </h3>
                    <div
                      className={`sj-isi-wadah grid transition-[grid-template-rows,opacity] duration-500 ${
                        pilih ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
                      }`}
                    >
                      <p className="sj-isi max-w-xl overflow-hidden pt-2 text-sm leading-relaxed text-white/90 sm:pt-3 sm:text-base lg:text-[1.0625rem]">
                        {z.isi}
                      </p>
                    </div>
                  </div>
                </article>
              )
            })}
          </div>

          {/* ===== stickman + garis tanah (bawah) ===== */}
          <div className="sj-masuk relative mt-2 h-[calc(var(--tinggi)+4px)] shrink-0 [--tinggi:84px] sm:mt-3 sm:[--tinggi:110px] lg:[--tinggi:128px]">
            <div className="absolute inset-x-0 bottom-0 h-[3px] rounded-full bg-hutan/25" aria-hidden="true" />
            <div ref={wadahTokoh} className="absolute left-0 top-0 will-change-transform">
              <div aria-hidden="true">
                <TokohSejarah rig={rig} className="h-[var(--tinggi)] w-auto" />
              </div>

              {/* layar lebar: tombol tepat di samping kanan stickman */}
              <TombolLanjut tampil={selesai} className="absolute left-full top-1/2 ml-5 hidden -translate-y-1/2 lg:inline-flex" />
            </div>
            {/* layar sedang: tombol di kiri baris (stickman ada di kanan), supaya tidak terpotong */}
            <TombolLanjut tampil={selesai} className="absolute left-0 top-1/2 hidden -translate-y-1/2 sm:inline-flex lg:hidden" />
          </div>

          {/* HP: tombol di bawah garis tanah */}
          <div className="mt-4 flex shrink-0 justify-center sm:hidden">
            <TombolLanjut tampil={selesai} className="inline-flex" />
          </div>
        </div>
      </div>
    </section>
  )
}
