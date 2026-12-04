import { useLayoutEffect, useRef } from 'react'
import { Link } from 'react-router'
import { gsap, prefersReducedMotion } from '../lib/gsap'
import { daftarRT, sambutan } from '../data/kampung'
import { lembaga, pengurusInti, periodePengurus, seksi } from '../data/pengurus'
import { KepalaBagian, KepalaKabar, NavBagian } from '../components/kabar/bagian'

/*
  Halaman seluruh pengurus (/pengurus), gaya sama dengan halaman Kabar & Tentang Kampung.
  Ketua RW dan Ketua RT memakai foto yang sama dengan beranda.
*/

const BAGIAN = [
  { id: 'inti', label: 'Pengurus Inti' },
  { id: 'seksi', label: 'Seksi' },
  { id: 'ketua-rt', label: 'Ketua RT' },
  { id: 'lembaga', label: 'Lembaga' },
]

function Foto({ src, alt }) {
  return (
    <div className="relative aspect-[4/5] overflow-hidden rounded-2xl bg-susu">
      <img src={src} alt={alt} loading="lazy" decoding="async" className="absolute inset-0 size-full object-cover transition-transform duration-700 group-hover:scale-[1.03]" />
    </div>
  )
}

function KartuPengurus({ p, meta }) {
  return (
    <li className="group">
      <Foto src={p.foto} alt={`${p.nama}, ${p.jabatan}`} />
      <p className="mt-5 text-[0.72rem] font-semibold uppercase tracking-[0.14em] text-coklat">{p.jabatan}</p>
      <h3 className="mt-2 text-[1.3rem] font-extrabold leading-tight text-ink">{p.nama}</h3>
      {meta && <p className="mt-1.5 text-[0.95rem] font-medium text-ink/55">{meta}</p>}
      {p.tugas && <p className="mt-2.5 text-[1rem] leading-relaxed text-ink/70">{p.tugas}</p>}
    </li>
  )
}

const Grid = ({ children }) => <ul className="mt-12 grid gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-4">{children}</ul>

function Inti() {
  const [ketua, ...lain] = pengurusInti
  return (
    <div>
      <KepalaBagian label="Pengurus inti" judul="Yang memimpin RW 05" />

      {/* ketua RW ditampilkan lebih besar */}
      <article className="mt-12 grid items-center gap-8 rounded-3xl bg-hijau-gelap p-5 text-white sm:p-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-14 lg:p-10">
        <div className="relative aspect-[4/5] overflow-hidden rounded-2xl">
          <img src={ketua.foto} alt={sambutan.fotoAlt} className="absolute inset-0 size-full object-cover" />
        </div>
        <div>
          <p className="text-[0.78rem] font-semibold uppercase tracking-[0.18em] text-coklat-muda">
            {ketua.jabatan} · Periode {periodePengurus}
          </p>
          <h3 className="mt-4 font-serif text-[clamp(2.1rem,3.8vw,3rem)] leading-[1.02]">{ketua.nama}</h3>
          <blockquote className="mt-6 border-l-2 border-coklat-muda pl-5 font-serif text-[1.2rem] italic leading-snug text-white/85 sm:text-[1.35rem]">
            “{sambutan.kutipan}”
          </blockquote>
          <p className="mt-6 max-w-xl text-[1.05rem] leading-relaxed text-white/65">{ketua.tugas}</p>
        </div>
      </article>

      <Grid>
        {lain.map((p) => (
          <KartuPengurus key={p.jabatan} p={p} />
        ))}
      </Grid>
    </div>
  )
}

function Seksi() {
  return (
    <div>
      <KepalaBagian label="Seksi-seksi" judul="Yang mengurus urusan sehari-hari">
        <p className="mt-6 text-[1.08rem] leading-[1.8] text-ink/75">Setiap seksi membantu pengurus inti menangani bidangnya, termasuk menindaklanjuti laporan warga di SIPEWA.</p>
      </KepalaBagian>
      <Grid>
        {seksi.map((p) => (
          <KartuPengurus key={p.jabatan} p={p} />
        ))}
      </Grid>
    </div>
  )
}

function KetuaRT() {
  return (
    <div>
      <KepalaBagian label="Ketua RT" judul="Delapan RT, delapan penjaga gang">
        <p className="mt-6 text-[1.08rem] leading-[1.8] text-ink/75">Ketua RT adalah pintu pertama warga. Laporan di SIPEWA lebih dulu ditangani di tingkat RT sebelum diteruskan ke RW.</p>
      </KepalaBagian>
      <Grid>
        {daftarRT.map((r) => (
          <KartuPengurus
            key={r.rt}
            p={{ jabatan: `Ketua ${r.rt}`, nama: r.ketua, foto: r.foto }}
            meta={`${r.kk} KK · ${r.fasilitas.join(', ')}`}
          />
        ))}
      </Grid>
    </div>
  )
}

function Lembaga() {
  return (
    <div>
      <KepalaBagian label="Lembaga kampung" judul="Penggerak kegiatan warga" />
      <Grid>
        {lembaga.map((p) => (
          <KartuPengurus key={p.jabatan} p={p} />
        ))}
      </Grid>
    </div>
  )
}

const ISI = { inti: Inti, seksi: Seksi, 'ketua-rt': KetuaRT, lembaga: Lembaga }

export default function Pengurus() {
  const isi = useRef(null)

  useLayoutEffect(() => {
    if (prefersReducedMotion()) return
    const ctx = gsap.context(() => {
      gsap.utils.toArray('.pg-bagian').forEach((s) => {
        gsap.from(s, { y: 30, autoAlpha: 0, duration: 0.8, ease: 'power3.out', scrollTrigger: { trigger: s, start: 'top 82%' } })
      })
    }, isi)
    return () => ctx.revert()
  }, [])

  return (
    <main className="min-h-svh bg-gading text-ink">
      <KepalaKabar
        jejak={[{ label: 'Beranda', to: '/' }, { label: 'Pengurus' }]}
        judul="Pengurus Kampung"
        deskripsi={`Orang-orang yang menjaga Kampung Hijau Sukoharjo tetap guyub, resik, dan aman, dari pengurus RW sampai ketua RT dan lembaga warga. Periode ${periodePengurus}.`}
        kembali="/#peta"
      />

      <NavBagian bagian={BAGIAN} />

      <div ref={isi}>
        {BAGIAN.map((b, i) => {
          const Isi = ISI[b.id]
          return (
            <section key={b.id} id={b.id} className={`scroll-mt-16 ${i ? 'border-t border-black/10' : ''}`}>
              <div className="pg-bagian mx-auto max-w-[1280px] px-4 py-20 sm:px-8 sm:py-24 lg:px-14">
                <Isi />
              </div>
            </section>
          )
        })}
      </div>

      <section className="bg-hijau-gelap text-white">
        <div className="mx-auto flex max-w-[1280px] flex-col items-start justify-between gap-8 px-4 py-16 sm:px-8 lg:flex-row lg:items-center lg:px-14">
          <div>
            <p className="font-serif text-[clamp(1.65rem,2.7vw,2.2rem)] leading-tight">Punya keluhan untuk pengurus?</p>
            <p className="mt-3 max-w-xl text-[1.05rem] leading-relaxed text-white/65">Sampaikan lewat SIPEWA supaya tercatat, diteruskan ke pengurus yang tepat, dan bisa kamu pantau sampai selesai.</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link to="/masuk" className="inline-flex min-h-14 items-center rounded-full bg-coklat-muda px-7 text-base font-bold text-hijau-gelap transition-colors hover:bg-coklat-pucat">
              Ajukan pengaduan
            </Link>
            <Link to="/" className="inline-flex min-h-14 items-center rounded-full border border-white/30 px-7 text-base font-semibold text-white transition-colors hover:border-white">
              Kembali ke beranda
            </Link>
          </div>
        </div>
      </section>
    </main>
  )
}
