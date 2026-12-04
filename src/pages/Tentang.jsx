import { useLayoutEffect, useRef } from 'react'
import { Link } from 'react-router'
import { gsap, prefersReducedMotion } from '../lib/gsap'
import { angka, daftarRT, nilaiKampung } from '../data/kampung'
import { fasilitas, komposisiUsia, profilWilayah, sejarahLengkap, visiMisi } from '../data/tentang'
import { FotoArtikel, KepalaKabar, NavBagian } from '../components/kabar/bagian'

/*
  Halaman Tentang Kampung (/tentang), gaya sama dengan halaman Kabar Kampung:
  kepala hijau tua (Maksimedia), tab huruf kapital dengan segitiga emas, kartu foto gaya Arkaliving.
  Font: judul serif (Besley), sisanya Atkinson Hyperlegible.
*/

const BAGIAN = [
  { id: 'profil', label: 'Profil' },
  { id: 'visi', label: 'Visi & Misi' },
  { id: 'sejarah', label: 'Sejarah' },
  { id: 'angka', label: 'Angka' },
  { id: 'fasilitas', label: 'Fasilitas' },
]

const angkaId = (n, desimal = 0) => n.toLocaleString('id-ID', { minimumFractionDigits: desimal, maximumFractionDigits: desimal })

/** Kepala tiap bagian: label kecil hijau + judul serif */
function KepalaBagian({ label, judul, children }) {
  return (
    <div className="max-w-3xl">
      <p className="text-[0.8rem] font-semibold uppercase tracking-[0.2em] text-coklat">{label}</p>
      <h2 className="mt-3 font-serif text-[clamp(2rem,3.6vw,2.8rem)] font-medium leading-[1.05] text-hijau">{judul}</h2>
      {children}
    </div>
  )
}

const Daun = () => (
  <svg viewBox="0 0 24 24" className="mt-1 size-5 shrink-0 text-coklat" fill="currentColor" aria-hidden="true">
    <path d="M20 4c-7.5 0-13 3.6-14.6 9.3-.5 1.8-.4 3.6.2 5.2L3.3 20.8l1.4 1.4 2.3-2.3c1.5.6 3.2.7 4.9.3C17.7 18.6 20 12.9 20 4Zm-9.5 13.1 5.2-6.6-6.8 5c.1-.4.2-.8.3-1.1C10.4 10.8 14 8.3 18 7.6c-.6 5.2-3.2 8.6-7.5 9.5Z" />
  </svg>
)

/* ---------------- bagian-bagian ---------------- */

function Profil() {
  return (
    <div className="grid gap-12 lg:grid-cols-[minmax(0,1fr)_420px] lg:gap-16">
      <div>
        <KepalaBagian label="Profil wilayah" judul="Kampung di pinggir kota, diapit kali dan jalan raya" />
        <div className="mt-8 max-w-2xl space-y-5 text-[1.08rem] leading-[1.85] text-ink/80">
          {profilWilayah.paragraf.map((p) => (
            <p key={p.slice(0, 20)}>{p}</p>
          ))}
        </div>

        <h3 className="mt-12 text-[0.8rem] font-semibold uppercase tracking-[0.2em] text-ink/60">Batas wilayah</h3>
        <ul className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {profilWilayah.batas.map((b) => (
            <li key={b.arah} className="rounded-2xl border border-susu-tua bg-white p-4">
              <p className="text-[0.75rem] font-bold uppercase tracking-[0.14em] text-coklat">{b.arah}</p>
              <p className="mt-1.5 text-[1rem] leading-snug text-ink">{b.isi}</p>
            </li>
          ))}
        </ul>
      </div>

      <dl className="self-start rounded-2xl bg-hijau-gelap p-7 text-white sm:p-8">
        {profilWilayah.data.map((d, i) => (
          <div key={d.label} className={`py-4 ${i ? 'border-t border-white/10' : 'pt-0'}`}>
            <dt className="text-[0.75rem] font-semibold uppercase tracking-[0.16em] text-coklat-muda">{d.label}</dt>
            <dd className="mt-1 text-[1.08rem] leading-snug text-white/90">{d.isi}</dd>
          </div>
        ))}
      </dl>
    </div>
  )
}

function Visi() {
  return (
    <div>
      <KepalaBagian label="Visi, misi & nilai" judul="Arah yang kami jaga bersama" />
      <div className="mt-10 grid gap-12 lg:grid-cols-2 lg:gap-16">
        <blockquote className="font-serif text-[clamp(1.5rem,2.2vw,1.85rem)] leading-snug text-hijau">
          <span className="mb-3 block text-[0.8rem] font-sans font-semibold uppercase tracking-[0.2em] text-ink/60">Visi</span>
          {visiMisi.visi}
        </blockquote>
        <div>
          <p className="text-[0.8rem] font-semibold uppercase tracking-[0.2em] text-ink/60">Misi</p>
          <ul className="mt-4 space-y-4">
            {visiMisi.misi.map((m) => (
              <li key={m} className="flex gap-3 text-[1.06rem] leading-relaxed text-ink/80">
                <Daun />
                {m}
              </li>
            ))}
          </ul>
        </div>
      </div>

      <ul className="mt-16 grid gap-x-10 gap-y-14 sm:grid-cols-2 lg:grid-cols-4">
        {nilaiKampung.map((n) => (
          <li key={n.kata}>
            <FotoArtikel item={{ foto: n.foto, jenis: 'program' }} className="aspect-[4/3]" />
            <p className="mt-5 text-[0.7rem] font-semibold uppercase tracking-[0.12em] text-coklat">Nilai kampung</p>
            <h3 className="mt-2 text-[1.45rem] font-extrabold uppercase leading-[1.15] text-ink">{n.kata}</h3>
            <p className="mt-3 text-[1.02rem] leading-relaxed text-ink/70">{n.arti}</p>
          </li>
        ))}
      </ul>
    </div>
  )
}

function Sejarah() {
  return (
    <div>
      <KepalaBagian label="Sejarah lengkap" judul="Dari rawa menjadi kampung hijau">
        <p className="mt-6 text-[1.08rem] leading-[1.8] text-ink/75">
          Lebih dari tujuh puluh tahun perjalanan, dari rumah panggung di atas tambak sampai kampung yang melapor lewat ponsel.
        </p>
      </KepalaBagian>

      <ol className="relative mt-14 border-l-2 border-susu-tua pl-7 sm:ml-[7.5rem] sm:pl-10">
        {sejarahLengkap.map((z) => (
          <li key={z.tahun} className="relative pb-14 last:pb-0">
            {/* titik di garis */}
            <span
              className={`absolute top-2 -translate-x-1/2 rounded-full border-[3px] border-gading ${
                z.foto ? 'size-5 bg-coklat' : 'size-4 bg-coklat'
              } -left-7 sm:-left-10`}
              style={{ marginLeft: '-1px' }}
              aria-hidden="true"
            />
            {/* tahun: di kiri garis pada layar lebar */}
            <p className="font-serif text-[1.65rem] leading-none text-hijau sm:absolute sm:-left-[10.5rem] sm:top-0 sm:w-24 sm:text-right sm:text-[2rem]">
              {z.tahun}
            </p>
            <h3 className={`mt-2 font-extrabold uppercase leading-[1.15] text-ink sm:mt-0 ${z.foto ? 'text-[1.45rem] sm:text-[1.6rem]' : 'text-[1.15rem]'}`}>
              {z.judul}
            </h3>
            {z.foto && <FotoArtikel item={{ foto: z.foto, jenis: 'program' }} className="mt-5 aspect-[16/9] max-w-3xl rounded-2xl" />}
            <div className="mt-4 max-w-2xl space-y-4 text-[1.05rem] leading-[1.8] text-ink/75">
              {z.isi.map((p) => (
                <p key={p.slice(0, 20)}>{p}</p>
              ))}
            </div>
          </li>
        ))}
      </ol>
    </div>
  )
}

function Angka() {
  const total = komposisiUsia.reduce((s, k) => s + k.jumlah, 0)
  const maksKK = Math.max(...daftarRT.map((r) => r.kk))
  return (
    <div>
      <KepalaBagian label="Angka kampung" judul="Kampung kami dalam angka" />

      <ul className="mt-12 grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-susu-tua bg-susu-tua sm:grid-cols-3 lg:grid-cols-5">
        {angka.map((a) => (
          <li key={a.jenis} className="bg-white p-6 sm:p-7">
            <p className="text-[clamp(2.2rem,3.4vw,2.9rem)] font-extrabold leading-none tracking-[-0.02em] text-hijau">
              {angkaId(a.nilai, a.desimal)}
              {a.akhiran}
              <span className="ml-1.5 text-[1rem] font-semibold tracking-normal text-ink/60">{a.satuan === a.label ? '' : a.satuan}</span>
            </p>
            <p className="mt-3 text-[0.8rem] font-bold uppercase tracking-[0.12em] text-coklat">{a.label}</p>
            <p className="mt-1 text-[0.98rem] leading-snug text-ink/70">{a.keterangan}</p>
          </li>
        ))}
      </ul>

      <div className="mt-16 grid gap-14 lg:grid-cols-2 lg:gap-16">
        {/* komposisi usia */}
        <div>
          <h3 className="text-[0.8rem] font-semibold uppercase tracking-[0.2em] text-ink/60">Komposisi usia warga</h3>
          <div className="mt-5 flex h-5 overflow-hidden rounded-full" role="img" aria-label="Komposisi usia warga">
            {komposisiUsia.map((k) => (
              <span key={k.label} style={{ width: `${(k.jumlah / total) * 100}%`, background: k.warna }} />
            ))}
          </div>
          <ul className="mt-6 space-y-4">
            {komposisiUsia.map((k) => (
              <li key={k.label} className="flex items-center gap-4 border-b border-susu-tua pb-4">
                <span className="size-4 shrink-0 rounded-full" style={{ background: k.warna }} aria-hidden="true" />
                <div className="min-w-0 flex-1">
                  <p className="text-[1.05rem] font-semibold text-ink">{k.label}</p>
                  <p className="text-[0.92rem] text-ink/60">{k.rentang}</p>
                </div>
                <p className="text-right">
                  <span className="text-[1.15rem] font-extrabold text-ink">{angkaId(k.jumlah)}</span>
                  <span className="ml-2 text-[0.92rem] text-ink/60">{Math.round((k.jumlah / total) * 100)}%</span>
                </p>
              </li>
            ))}
          </ul>
        </div>

        {/* sebaran KK per RT */}
        <div>
          <h3 className="text-[0.8rem] font-semibold uppercase tracking-[0.2em] text-ink/60">Kepala keluarga per RT</h3>
          <ul className="mt-5 space-y-3">
            {daftarRT.map((r) => (
              <li key={r.rt} className="grid grid-cols-[4.5rem_minmax(0,1fr)_3rem] items-center gap-3">
                <span className="text-[1rem] font-bold text-ink">{r.rt}</span>
                <span className="relative h-9 overflow-hidden rounded-lg bg-susu">
                  <span className="absolute inset-y-0 left-0 rounded-lg bg-hijau-sedang" style={{ width: `${(r.kk / maksKK) * 100}%` }} />
                  <span className="absolute inset-y-0 left-3 flex items-center truncate text-[0.88rem] font-medium text-white">{r.ketua}</span>
                </span>
                <span className="text-right text-[1.05rem] font-extrabold text-ink">{r.kk}</span>
              </li>
            ))}
          </ul>
          <p className="mt-4 text-[0.92rem] text-ink/60">Jumlah KK, bersama nama ketua RT masing-masing.</p>
        </div>
      </div>
    </div>
  )
}

function Fasilitas() {
  return (
    <div>
      <KepalaBagian label="Fasilitas umum" judul="Tempat warga berkumpul dan dilayani" />
      <ul className="mt-12 grid gap-x-12 gap-y-16 sm:grid-cols-2 lg:grid-cols-4">
        {fasilitas.map((f) => (
          <li key={f.nama}>
            <FotoArtikel item={{ ...f, jenis: 'program' }} className="aspect-[16/10]" />
            <p className="mt-6 flex flex-wrap items-center gap-x-3 gap-y-1 text-[0.7rem] font-medium uppercase tracking-[0.12em]">
              <span className="font-semibold text-coklat">{f.kategori}</span>
              <span className="text-ink/55">{f.rt}</span>
              <span className="text-ink/55">{f.jam}</span>
            </p>
            <h3 className="mt-4 text-[1.35rem] font-extrabold uppercase leading-[1.15] text-ink">{f.nama}</h3>
            <p className="mt-3 text-[1.02rem] leading-relaxed text-ink/70">{f.isi}</p>
          </li>
        ))}
      </ul>
    </div>
  )
}

const ISI = { profil: Profil, visi: Visi, sejarah: Sejarah, angka: Angka, fasilitas: Fasilitas }

/* ---------------- halaman ---------------- */

export default function Tentang() {
  const isi = useRef(null)

  // bagian muncul pelan saat digulir
  useLayoutEffect(() => {
    if (prefersReducedMotion()) return
    const ctx = gsap.context(() => {
      gsap.utils.toArray('.tt-bagian').forEach((s) => {
        gsap.from(s, { y: 30, autoAlpha: 0, duration: 0.8, ease: 'power3.out', scrollTrigger: { trigger: s, start: 'top 82%' } })
      })
    }, isi)
    return () => ctx.revert()
  }, [])

  return (
    <main className="min-h-svh bg-gading text-ink">
      <KepalaKabar
        jejak={[{ label: 'Beranda', to: '/' }, { label: 'Tentang Kampung' }]}
        judul="Tentang Kampung"
        deskripsi="Mengenal Kampung Hijau Sukoharjo lebih dekat: wilayahnya, arah yang dijaga warganya, perjalanan sejarahnya, angka-angkanya, dan tempat-tempat yang dipakai bersama."
        kembali="/#sejarah"
      />

      <NavBagian bagian={BAGIAN} />

      <div ref={isi}>
        {BAGIAN.map((b, i) => {
          const Isi = ISI[b.id]
          return (
            <section key={b.id} id={b.id} className={`scroll-mt-16 ${i ? 'border-t border-black/10' : ''}`}>
              <div className="tt-bagian mx-auto max-w-[1280px] px-4 py-20 sm:px-8 sm:py-24 lg:px-14">
                <Isi />
              </div>
            </section>
          )
        })}
      </div>

      {/* penutup */}
      <section className="bg-hijau-gelap text-white">
        <div className="mx-auto flex max-w-[1280px] flex-col items-start justify-between gap-8 px-4 py-16 sm:px-8 lg:flex-row lg:items-center lg:px-14">
          <div>
            <p className="font-serif text-[clamp(1.65rem,2.7vw,2.2rem)] leading-tight">Ada yang perlu dibenahi di kampung?</p>
            <p className="mt-3 max-w-xl text-[1.05rem] leading-relaxed text-white/65">Sampaikan lewat SIPEWA, pengurus RT dan RW akan menindaklanjuti dan kamu bisa memantau prosesnya.</p>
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
