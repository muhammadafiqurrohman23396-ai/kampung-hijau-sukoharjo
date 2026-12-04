import { Link, Navigate, useParams } from 'react-router'
import { artikelKabar, cariArtikel } from '../data/kabar'
import { FotoArtikel, KartuArtikel, KepalaKabar, MetaArtikel } from '../components/kabar/bagian'

/** Halaman baca satu kabar (/kabar/:slug), font & gaya sama dengan halaman Kabar Kampung. */
export default function ArtikelKabar() {
  const { slug } = useParams()
  const a = cariArtikel(slug)
  if (!a || a.jenis === 'umkm') return <Navigate to="/kabar" replace />

  const namaTab = a.jenis === 'pencapaian' ? 'Pencapaian' : 'Program'
  const lainnya = artikelKabar.filter((x) => x.jenis === a.jenis && x.slug !== a.slug).slice(0, 3)

  return (
    <main className="min-h-svh bg-gading text-ink">
      <KepalaKabar
        jejak={[
          { label: 'Beranda', to: '/' },
          { label: 'Kabar Kampung', to: '/kabar' },
          { label: namaTab, to: a.jenis === 'pencapaian' ? '/kabar?tab=pencapaian' : '/kabar?filter=program' },
          { label: a.label },
        ]}
        judul={a.judul}
      >
        <MetaArtikel item={a} className="mt-8 [&_span]:text-white/60 [&_span:first-child]:text-susu" />
      </KepalaKabar>

      <article className="mx-auto max-w-[920px] px-4 pb-20 pt-12 sm:px-8 sm:pt-16">
        <FotoArtikel item={a} className="aspect-[16/9] rounded-2xl" />
        <p className="mt-12 font-serif text-[1.45rem] leading-snug text-hijau sm:text-[1.7rem]">{a.ringkas}</p>
        <div className="mt-8 space-y-6 text-[1.08rem] leading-[1.85] text-ink/80">
          {a.isi.map((p) => (
            <p key={p.slice(0, 24)}>{p}</p>
          ))}
        </div>
        <Link
          to={a.jenis === 'pencapaian' ? '/kabar?tab=pencapaian' : '/kabar'}
          className="mt-12 inline-flex items-center gap-2 border-b border-ink/25 pb-3 text-[0.8rem] font-bold uppercase tracking-[0.18em]"
        >
          <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
            <path d="M19 12H5M11 6l-6 6 6 6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          Kembali ke Kabar Kampung
        </Link>
      </article>

      {lainnya.length > 0 && (
        <section className="border-t border-black/10 bg-white" aria-labelledby="kabar-lain">
          <div className="mx-auto max-w-[1280px] px-4 py-20 sm:px-8 lg:px-14">
            <h2 id="kabar-lain" className="text-center text-[0.95rem] font-semibold uppercase tracking-[0.16em] text-ink">
              {namaTab} lainnya
            </h2>
            <ul className="mt-12 grid gap-x-12 gap-y-16 sm:grid-cols-2 lg:grid-cols-3">
              {lainnya.map((x) => (
                <li key={x.slug}>
                  <KartuArtikel item={x} />
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}
    </main>
  )
}
