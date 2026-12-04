import { useState } from 'react'
import { ChevronLeft, ChevronRight, Download } from 'lucide-react'
import { useAuth } from '../../AuthProvider'
import { KATEGORI, Kartu, LencanaKategori, LogoMark, Tombol, formatTanggal, rtLabel } from '../../ui'
import { menungguTutup, useMuat } from '../../data'
import { Isi, KepalaHalaman } from '../Kerangka'
import { GagalMuat, LencanaPengaduan, Memuat } from '../komponen'
import { rataLama } from './Dasbor'

const RT = [1, 2, 3, 4, 5, 6, 7, 8]
const namaBulan = (d) => d.toLocaleDateString('id-ID', { month: 'long', year: 'numeric' })

function Sel({ children, kanan, tebal, className = '' }) {
  return (
    <td className={`border-b border-abu-200 px-3 py-2.5 ${kanan ? 'text-right' : ''} ${tebal ? 'font-bold text-abu-900' : 'text-abu-700'} ${className}`}>
      {children}
    </td>
  )
}

function Kepala({ kolom }) {
  return (
    <thead>
      <tr className="bg-abu-50 text-sm text-abu-500">
        {kolom.map((k, i) => (
          <th key={k} className={`px-3 py-2.5 font-semibold ${i > 0 && i >= kolom.length - 3 ? 'text-right' : 'text-left'}`}>{k}</th>
        ))}
      </tr>
    </thead>
  )
}

/** D4 · DD3 · Rekap bulanan (dicetak ke PDF lewat dialog cetak peramban) */
export default function Rekap() {
  const { profil } = useAuth()
  const [bulan, setBulan] = useState(() => {
    const d = new Date()
    return new Date(d.getFullYear(), d.getMonth(), 1)
  })
  const akhir = new Date(bulan.getFullYear(), bulan.getMonth() + 1, 1)
  const { data, galat, memuat, muat } = useMuat(
    (db) =>
      db
        .from('pengaduan')
        .select('id, nomor_tiket, judul, rt, kategori, status, lisan, created_at, updated_at, dilaporkan_selesai')
        .gte('created_at', bulan.toISOString())
        .lt('created_at', akhir.toISOString())
        .order('created_at'),
    [bulan.getTime()]
  )
  const semua = data ?? []
  const geser = (n) => setBulan(new Date(bulan.getFullYear(), bulan.getMonth() + n, 1))
  const bulanDepanBelumAda = akhir > new Date()

  const selesai = semua.filter((p) => p.status === 'selesai').length
  const ditolak = semua.filter((p) => p.status === 'ditolak').length
  const berjalan = semua.length - selesai - ditolak
  const persen = semua.length ? Math.round((selesai / semua.length) * 100) : 0
  const ringkas = [
    ['Pengaduan masuk', semua.length],
    ['Selesai', `${selesai} (${persen}%)`],
    ['Masih berjalan', berjalan],
    ['Rata-rata penanganan', rataLama(semua) ?? '-'],
  ]

  return (
    <>
      <KepalaHalaman
        jejak={`${profil.jabatan || 'Pengurus RW 05'} · Laporan`}
        judul="Rekap Bulanan"
        aksi={<Tombol onClick={() => window.print()} disabled={memuat}><Download className="size-5" />Unduh PDF</Tombol>}
      />
      <Isi>
        <div className="mb-5 flex items-center gap-2 print:hidden">
          <Tombol varian="garis" onClick={() => geser(-1)} aria-label="Bulan sebelumnya" className="px-3"><ChevronLeft className="size-5" /></Tombol>
          <p className="min-w-44 text-center text-lg font-bold capitalize text-abu-900">{namaBulan(bulan)}</p>
          <Tombol varian="garis" onClick={() => geser(1)} disabled={bulanDepanBelumAda} aria-label="Bulan berikutnya" className="px-3"><ChevronRight className="size-5" /></Tombol>
        </div>

        {galat ? (
          <GagalMuat ulang={muat} />
        ) : memuat ? (
          <Memuat />
        ) : (
          <Kartu className="p-4 sm:p-8 print:border-0 print:p-0">
            <header className="flex items-center gap-4 border-b-2 border-hijau pb-5">
              <LogoMark className="h-14 w-12 shrink-0" />
              <div>
                <p className="text-sm font-semibold uppercase tracking-[0.12em] text-coklat">Rekap pengaduan warga</p>
                <h2 className="text-xl font-bold text-abu-900 sm:text-2xl">RW 05 Kampung Hijau Sukoharjo · <span className="capitalize">{namaBulan(bulan)}</span></h2>
                <p className="text-sm text-abu-500">Kec. Sukoharjo, Surabaya · dibuat {formatTanggal(new Date().toISOString(), true)}</p>
              </div>
            </header>

            <dl className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
              {ringkas.map(([l, n]) => (
                <div key={l} className="rounded-2xl bg-abu-50 p-4">
                  <dt className="text-sm text-abu-500">{l}</dt>
                  <dd className="mt-1 text-2xl font-bold text-abu-900">{n}</dd>
                </div>
              ))}
            </dl>

            <div className="mt-8 grid gap-8 lg:grid-cols-2">
              <section>
                <h3 className="mb-3 font-bold text-abu-900">Menurut RT</h3>
                <table className="w-full border-collapse text-[0.95rem]">
                  <Kepala kolom={['Wilayah', 'Masuk', 'Selesai', 'Berjalan']} />
                  <tbody>
                    {RT.map((n) => {
                      const x = semua.filter((p) => p.rt === n)
                      const s = x.filter((p) => p.status === 'selesai').length
                      const b = x.filter((p) => !['selesai', 'ditolak'].includes(p.status)).length
                      return (
                        <tr key={n}>
                          <Sel tebal>{rtLabel(n)}</Sel>
                          <Sel kanan>{x.length}</Sel>
                          <Sel kanan>{s}</Sel>
                          <Sel kanan>{b}</Sel>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </section>
              <section>
                <h3 className="mb-3 font-bold text-abu-900">Menurut kategori</h3>
                <table className="w-full border-collapse text-[0.95rem]">
                  <Kepala kolom={['Kategori', 'Masuk', 'Selesai', 'Lisan']} />
                  <tbody>
                    {Object.entries(KATEGORI).map(([k, v]) => {
                      const x = semua.filter((p) => p.kategori === k)
                      return (
                        <tr key={k}>
                          <Sel tebal>{v.label}</Sel>
                          <Sel kanan>{x.length}</Sel>
                          <Sel kanan>{x.filter((p) => p.status === 'selesai').length}</Sel>
                          <Sel kanan>{x.filter((p) => p.lisan).length}</Sel>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </section>
            </div>

            <section className="mt-8">
              <h3 className="mb-3 font-bold text-abu-900">Daftar pengaduan</h3>
              {semua.length ? (
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[640px] border-collapse text-[0.95rem]">
                    <thead>
                      <tr className="bg-abu-50 text-left text-sm text-abu-500">
                        {['No. Tiket', 'Tanggal', 'RT', 'Judul', 'Kategori', 'Status'].map((k) => (
                          <th key={k} className="px-3 py-2.5 font-semibold">{k}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {semua.map((p) => (
                        <tr key={p.id} className="break-inside-avoid">
                          <Sel tebal className="tabular-nums">{p.nomor_tiket}</Sel>
                          <Sel>{formatTanggal(p.created_at)}</Sel>
                          <Sel>{rtLabel(p.rt)}</Sel>
                          <Sel>{p.judul}{p.lisan ? ' (lisan)' : ''}</Sel>
                          <Sel><LencanaKategori kategori={p.kategori} /></Sel>
                          <Sel><LencanaPengaduan p={p} /></Sel>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <p className="rounded-2xl bg-abu-50 p-4 text-abu-500">Tidak ada pengaduan pada bulan ini.</p>
              )}
              {semua.some(menungguTutup) && (
                <p className="mt-3 text-sm text-abu-500">"Menunggu ditutup" berarti RT sudah melaporkan selesai dan menunggu pemeriksaan Pengurus RW.</p>
              )}
            </section>

            <footer className="mt-12 hidden justify-end print:flex">
              <div className="w-64 text-center">
                <p>Surabaya, {formatTanggal(new Date().toISOString())}</p>
                <p>{profil.jabatan || 'Ketua RW 05'}</p>
                <div className="h-20" />
                <p className="border-t border-abu-900 pt-1 font-bold">{profil.nama}</p>
              </div>
            </footer>
          </Kartu>
        )}
      </Isi>
    </>
  )
}
