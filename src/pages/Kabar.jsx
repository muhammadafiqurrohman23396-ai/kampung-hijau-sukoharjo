import { useLayoutEffect, useMemo, useRef } from 'react'
import { useSearchParams } from 'react-router'
import { gsap, prefersReducedMotion } from '../lib/gsap'
import { artikelKabar } from '../data/kabar'
import { KartuArtikel, KepalaKabar } from '../components/kabar/bagian'

const TAB = [
  { id: 'program', label: 'Program' },
  { id: 'pencapaian', label: 'Pencapaian' },
]
// pil filter khusus tab Program (referensi: moikaikopi)
const PIL = [
  { id: 'semua', label: 'Semua' },
  { id: 'program', label: 'Program' },
  { id: 'umkm', label: 'UMKM' },
]

/**
 * Halaman Kabar Kampung (/kabar).
 * Kepala gaya Maksimedia → tab PROGRAM / PENCAPAIAN → (Program: pil Semua · Program · UMKM) → kartu gaya Arkaliving.
 * Pilihan tab & pil disimpan di alamat (?tab=…&filter=…) supaya bisa dibagikan dan tombol kembali bekerja.
 */
export default function Kabar() {
  const [param, setParam] = useSearchParams()
  const tab = param.get('tab') === 'pencapaian' ? 'pencapaian' : 'program'
  const filter = PIL.some((p) => p.id === param.get('filter')) ? param.get('filter') : 'semua'
  const grid = useRef(null)

  const daftar = useMemo(() => {
    if (tab === 'pencapaian') return artikelKabar.filter((a) => a.jenis === 'pencapaian')
    if (filter === 'program') return artikelKabar.filter((a) => a.jenis === 'program')
    if (filter === 'umkm') return artikelKabar.filter((a) => a.jenis === 'umkm')
    return artikelKabar.filter((a) => a.jenis === 'program' || a.jenis === 'umkm')
  }, [tab, filter])

  // kartu muncul bergantian setiap kali tab/pil berganti
  useLayoutEffect(() => {
    if (prefersReducedMotion() || !grid.current) return
    const tw = gsap.from(grid.current.children, { y: 26, autoAlpha: 0, duration: 0.6, stagger: 0.07, ease: 'power3.out' })
    return () => tw.revert()
  }, [tab, filter])

  const pilihTab = (id) => setParam(id === 'program' ? {} : { tab: id }, { replace: true })
  const pilihFilter = (id) => setParam(id === 'semua' ? {} : { filter: id }, { replace: true })

  return (
    <main className="min-h-svh bg-gading text-ink">
      <KepalaKabar
        jejak={[{ label: 'Beranda', to: '/' }, { label: 'Kabar Kampung' }]}
        judul="Kabar Kampung"
        deskripsi="Cerita tentang apa yang sedang dikerjakan warga Kampung Hijau Sukoharjo, penghargaan yang sudah diraih bersama, dan usaha warga yang bisa langsung kamu dukung."
      />

      {/* tab PROGRAM / PENCAPAIAN */}
      <div className="mx-auto max-w-[1280px] px-4 sm:px-8 lg:px-14">
        <div role="tablist" aria-label="Jenis kabar" className="flex justify-center gap-10 pt-8 sm:gap-16">
          {TAB.map((t) => {
            const aktif = t.id === tab
            return (
              <button
                key={t.id}
                role="tab"
                type="button"
                aria-selected={aktif}
                onClick={() => pilihTab(t.id)}
                className={`relative min-h-12 pb-5 text-[0.95rem] font-semibold uppercase tracking-[0.16em] transition-colors sm:text-[1.05rem] ${
                  aktif ? 'text-ink' : 'text-ink/45 hover:text-ink/70'
                }`}
              >
                {t.label}
                {/* segitiga emas penanda tab aktif */}
                <span
                  className={`absolute bottom-0 left-1/2 -translate-x-1/2 border-x-[8px] border-t-[9px] border-x-transparent border-t-coklat transition-opacity ${
                    aktif ? 'opacity-100' : 'opacity-0'
                  }`}
                  aria-hidden="true"
                />
              </button>
            )
          })}
        </div>

        {/* pil filter (khusus tab Program) */}
        {tab === 'program' && (
          <div className="mt-10 flex flex-wrap gap-3" role="group" aria-label="Saring kabar">
            {PIL.map((p) => {
              const aktif = p.id === filter
              return (
                <button
                  key={p.id}
                  type="button"
                  aria-pressed={aktif}
                  onClick={() => pilihFilter(p.id)}
                  className={`min-h-12 rounded-full border px-7 text-base font-semibold transition-colors ${
                    aktif ? 'border-ink bg-ink text-white' : 'border-susu-tua bg-transparent text-coklat-tua hover:border-susu-tua'
                  }`}
                >
                  {p.label}
                </button>
              )
            })}
          </div>
        )}

        {/* kartu */}
        <ul ref={grid} className={`grid gap-x-12 gap-y-16 pb-28 sm:grid-cols-2 lg:grid-cols-3 ${tab === 'program' ? 'mt-12' : 'mt-16'}`}>
          {daftar.map((item) => (
            <li key={item.slug}>
              <KartuArtikel item={item} />
            </li>
          ))}
        </ul>
      </div>
    </main>
  )
}
