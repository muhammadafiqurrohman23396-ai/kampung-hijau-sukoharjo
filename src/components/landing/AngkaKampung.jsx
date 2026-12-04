import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { gsap, ScrollTrigger, prefersReducedMotion } from '../../lib/gsap'
import { angka } from '../../data/kampung'
import { AngkaHitung } from '../angka/bersama'
import KartuRT from '../angka/KartuRT'
import KartuKK from '../angka/KartuKK'
import KartuWarga from '../angka/KartuWarga'
import KartuUMKM from '../angka/KartuUMKM'
import KartuSampah from '../angka/KartuSampah'

const ILUSTRASI = { rt: KartuRT, kk: KartuKK, warga: KartuWarga, umkm: KartuUMKM, sampah: KartuSampah }
// lama animasi ilustrasi sebelum angka mulai menghitung
const TUNDA = { rt: 3.75, kk: 0.9, warga: 1.2, umkm: 1.2, sampah: 0.6 }

const KUERI_LEBAR = '(min-width: 1024px)'
const KUERI_HOVER = '(hover: hover) and (min-width: 1024px)'

/** Pantau media query (ikut berubah saat jendela browser diubah ukurannya). */
function useCocok(kueri) {
  const [cocok, setCocok] = useState(false)
  useLayoutEffect(() => {
    const mq = window.matchMedia(kueri)
    const ubah = () => setCocok(mq.matches)
    ubah()
    mq.addEventListener('change', ubah)
    return () => mq.removeEventListener('change', ubah)
  }, [kueri])
  return cocok
}

function Kartu({ item, aktif, modeHover, onMasuk, onKeluar, onKetuk }) {
  const Ilustrasi = ILUSTRASI[item.jenis]
  return (
    <article
      className="ak-kartu relative flex w-full min-w-0 flex-col rounded-[28px] bg-kertas p-3 text-ink shadow-[0_24px_60px_-28px_rgba(0,0,0,.6)]"
      onMouseEnter={onMasuk}
      onMouseLeave={onKeluar}
      onFocus={onMasuk}
      onBlur={onKeluar}
      onClick={onKetuk}
      tabIndex={0}
      aria-label={`${item.label}: ${item.nilai.toLocaleString('id-ID')}${item.akhiran ?? ''} ${item.satuan}. ${item.keterangan}`}
    >
      <div className="flex items-center justify-between px-2 pb-3 pt-1">
        <h3 className="font-sans text-sm font-bold uppercase tracking-[0.14em] text-hutan">{item.label}</h3>
        <span
          className={`block size-2 rounded-full transition-colors duration-300 ${aktif ? 'bg-coklat' : 'bg-hutan/25'}`}
          aria-hidden="true"
        />
      </div>

      <div className="relative aspect-[4/3] overflow-hidden rounded-[20px]">
        <Ilustrasi aktif={aktif} />
      </div>

      {/* angka (muncul saat aktif) */}
      <div className="relative grid min-h-[6.5rem] px-2 pb-2 pt-4" aria-hidden="true">
        <p
          className={`self-center text-sm text-ink/50 transition-opacity duration-300 [grid-area:1/1] ${
            aktif ? 'opacity-0' : 'opacity-100'
          }`}
        >
          {modeHover ? 'Arahkan kursor ke sini' : ''}
        </p>
        <div className={`[grid-area:1/1] transition-opacity duration-500 ${aktif ? 'opacity-100' : 'opacity-0'}`}>
          <p className="flex items-baseline gap-1.5 leading-none text-hutan">
            <span className="font-serif text-[2.2rem] font-medium lg:text-[2.05rem] xl:text-[2.35rem]">
              <AngkaHitung nilai={item.nilai} desimal={item.desimal ?? 0} aktif={aktif} tunda={TUNDA[item.jenis]} />
              {item.akhiran}
            </span>
            <span className="font-sans text-base font-bold uppercase tracking-[0.08em]">{item.satuan}</span>
          </p>
          <p className="mt-2 text-sm leading-snug text-ink/65">{item.keterangan}</p>
        </div>
      </div>
    </article>
  )
}

/**
 * Angka Kampung.
 * Layar lebar: lima kartu bertumpuk → menyebar ke samping saat di-scroll (bagian ditahan/di-pin),
 *   lalu arahkan kursor ke kartu untuk memutar animasi & angka.
 * HP/tablet: kartu mula-mula bertumpuk; saat di-scroll tumpukan menempel di bawah header dan kartu teratas
 *   dilepas satu per satu ke bawah menjadi daftar kartu besar; kartu teratas memutar animasinya sendiri.
 */
export default function AngkaKampung() {
  const root = useRef(null)
  const panggung = useRef(null)
  const jajar = useRef(null)
  const lebar = useCocok(KUERI_LEBAR)
  const modeHover = useCocok(KUERI_HOVER)
  const [menyebar, setMenyebar] = useState(false)
  const [aktif, setAktif] = useState(() => angka.map(() => false))

  useLayoutEffect(() => {
    const reduce = prefersReducedMotion()
    const kartu = gsap.utils.toArray('.ak-kartu', root.current)
    const slot = gsap.utils.toArray('.ak-slot', root.current)
    setAktif(angka.map(() => false))
    setMenyebar(false)

    const ctx = gsap.context(() => {
      kartu.forEach((k, i) => gsap.set(k, { zIndex: kartu.length - i }))

      if (lebar) {
        // ===== layar lebar: tumpukan → menyebar ke samping (pin) =====
        const posisiTumpuk = () => {
          // offsetLeft tidak terpengaruh transform, jadi aman dihitung ulang kapan saja
          const tengahX = jajar.current.offsetWidth / 2
          return slot.map((s, i) => ({
            x: tengahX - (s.offsetLeft + s.offsetWidth / 2),
            y: i * 10,
            rotation: (i % 2 ? 1 : -1) * (2 + i * 1.5),
          }))
        }
        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: panggung.current,
            start: 'top top',
            end: () => `+=${window.innerHeight * 0.9}`,
            pin: true,
            scrub: reduce ? true : 0.6,
            invalidateOnRefresh: true,
            onUpdate: (self) => setMenyebar(self.progress > 0.97),
          },
        })
        tl.from(kartu, {
          x: (i) => posisiTumpuk()[i].x,
          y: (i) => posisiTumpuk()[i].y,
          rotation: (i) => posisiTumpuk()[i].rotation,
          scale: (i) => 1 - i * 0.015,
          ease: 'power2.inOut',
          stagger: { each: 0.06, from: 'end' },
        })
      } else {
        // ===== HP/tablet: tumpukan kartu menempel di bawah header, lalu kartu teratas dilepas satu per satu =====
        // ke tempatnya di daftar (ke bawah). Posisi dihitung langsung dari scroll supaya tidak ada kartu bertindihan.
        const ATAS = 96 // jarak tumpukan dari atas layar (di bawah header melayang)
        const KECIL = 0.55 // ukuran kartu saat masih di tumpukan
        let posisi = []
        let jarak = 1
        const ukur = () => {
          posisi = slot.map((s) => s.getBoundingClientRect().top + window.scrollY)
          jarak = posisi.length > 1 ? posisi[1] - posisi[0] : 1
        }
        let terakhir = -1
        const gambar = () => {
          const y0 = posisi[0] - window.scrollY // posisi layar kartu pertama di daftar
          const tumpuk = reduce ? y0 : Math.max(y0, ATAS) // posisi layar tumpukan
          const lepas = (ATAS - y0) / jarak // berapa kartu yang sudah dilepas (pecahan)
          kartu.forEach((k, i) => {
            const yLayar = posisi[i] - window.scrollY
            const dalam = Math.max(0, i - Math.max(lepas, 0)) // kedalaman di tumpukan (0 = paling atas)
            // 0 = masih kecil di tumpukan, 1 = ukuran penuh (membesar sesaat sebelum kartu dilepas)
            const tumbuh = Math.min(1, Math.max(0, (lepas - i + 0.35) / 0.35))
            const sisi = i % 2 ? 1 : -1
            gsap.set(k, {
              transformOrigin: '50% 0%',
              y: Math.min(0, tumpuk - yLayar) + Math.min(dalam, 3) * 14,
              rotation: reduce ? 0 : sisi * Math.min(dalam, 1) * (2 + i),
              scale: reduce ? 1 : (KECIL + (1 - KECIL) * tumbuh) * (1 - Math.min(dalam, 3) * 0.025),
            })
          })
          // kartu teratas tumpukan (yang sedang terlihat penuh) memutar animasinya
          const terlihat = y0 < window.innerHeight * 0.75 && posisi[posisi.length - 1] - window.scrollY > -200
          const idx = terlihat ? Math.min(kartu.length - 1, Math.max(0, Math.floor(lepas + 0.4))) : -1
          if (idx !== terakhir) {
            terakhir = idx
            setAktif(angka.map((_, j) => j === idx))
          }
        }
        ukur()
        gambar()
        ScrollTrigger.create({
          trigger: jajar.current,
          start: 'top bottom',
          end: 'bottom top',
          onUpdate: gambar,
          onRefresh: () => {
            ukur()
            gambar()
          },
          onLeave: gambar,
          onLeaveBack: gambar,
        })
      }

      if (reduce) return
      gsap.from('.ak-masuk', {
        y: 24,
        autoAlpha: 0,
        duration: 0.9,
        ease: 'power3.out',
        scrollTrigger: { trigger: root.current, start: 'top 75%' },
      })
    }, root)
    return () => ctx.revert()
  }, [lebar])

  // layar lebar: tumpukan dirapatkan lagi → semua kartu kembali ke awal
  useEffect(() => {
    if (lebar && !menyebar) setAktif((a) => (a.some(Boolean) ? a.map(() => false) : a))
  }, [menyebar, lebar])

  // layar lebar tanpa kursor (mis. tablet besar): setelah menyebar, kartu menyala bergantian sendiri
  useEffect(() => {
    if (!lebar || modeHover || !menyebar) return
    const waktu = angka.map((_, i) =>
      window.setTimeout(() => setAktif((a) => a.map((v, j) => (j === i ? true : v))), 250 + i * 450)
    )
    return () => waktu.forEach(clearTimeout)
  }, [menyebar, modeHover, lebar])

  const masuk = (i) => () => {
    if (!modeHover || !menyebar) return
    setAktif(angka.map((_, j) => j === i))
  }
  const keluar = (i) => () => {
    if (!modeHover) return
    setAktif((a) => a.map((v, j) => (j === i ? false : v)))
  }
  // tanpa kursor: ketuk kartu untuk memutar ulang animasinya
  const ketuk = (i) => () => {
    if (modeHover) return
    setAktif((a) => a.map((v, j) => (j === i ? false : v)))
    window.setTimeout(() => setAktif((a) => a.map((v, j) => (j === i ? true : v))), 350)
  }

  return (
    <section id="angka" ref={root} className="overflow-hidden bg-hutan-tua text-krem" aria-labelledby="ak-judul">
      <div
        ref={panggung}
        className="mx-auto flex max-w-[1360px] flex-col justify-center px-4 pb-24 pt-24 sm:px-8 lg:h-svh lg:min-h-[680px] lg:pb-10 lg:pt-[110px]"
      >
        <div className="ak-masuk">
          <p className="font-sans text-xs font-bold uppercase tracking-[0.18em] text-krem/60">Angka Kampung</p>
          <h2 id="ak-judul" className="mt-2 font-serif text-[1.7rem] leading-tight text-white sm:text-[2.2rem]">
            Kampung kecil, cerita besar
          </h2>
        </div>

        <div
          ref={jajar}
          className="relative mt-10 flex flex-col items-center gap-6 lg:mt-12 lg:flex-row lg:items-stretch lg:gap-4 xl:gap-5"
        >
          {angka.map((item, i) => (
            <div key={item.jenis} className="ak-slot flex w-[82%] max-w-[340px] lg:w-auto lg:max-w-none lg:flex-1">
              <Kartu
                item={item}
                aktif={aktif[i]}
                modeHover={modeHover}
                onMasuk={masuk(i)}
                onKeluar={keluar(i)}
                onKetuk={ketuk(i)}
              />
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
