import { Link } from 'react-router'
import { Bell, CheckCircle2, ClipboardList, Clock3, ExternalLink, MapPin, Plus } from 'lucide-react'
import { useAuth } from '../../AuthProvider'
import { Avatar, KotakInfo, Tombol, rtLabel } from '../../ui'
import { KOLOM_PENGADUAN, sapaan, useMuat } from '../../data'
import { Isi, KepalaHalaman, useKerangka } from '../Kerangka'
import { DaftarPengaduan, GagalMuat, KartuAngka, Kosong, Memuat } from '../komponen'

export const CatatanWargaKu = () => (
  <KotakInfo Ikon={ExternalLink} className="mt-6">
    Masalah jalan raya, PDAM, atau PLN merupakan kewenangan pemerintah kota. Laporkan melalui aplikasi WargaKu.
  </KotakInfo>
)

export const hitungRingkas = (daftar = []) => ({
  aktif: daftar.filter((p) => ['baru', 'didisposisikan', 'diproses'].includes(p.status)).length,
  selesai: daftar.filter((p) => p.status === 'selesai').length,
  total: daftar.length,
})

/** B1 · Beranda warga */
export default function BerandaWarga() {
  const { profil } = useAuth()
  const { lencana } = useKerangka()
  const { data, galat, memuat, muat } = useMuat(
    (db) => db.from('pengaduan').select(KOLOM_PENGADUAN).eq('pelapor_id', profil.id).order('created_at', { ascending: false }),
    [profil.id]
  )
  const r = hitungRingkas(data ?? [])
  const namaDepan = profil.nama.split(' ')[0]
  const terbaru = (data ?? []).slice(0, 5)

  return (
    <>
      {/* HP: kepala hijau seperti B1 */}
      <section className="bg-hijau px-4 pb-6 pt-5 text-white lg:hidden">
        <div className="flex items-center gap-3">
          <Avatar nama={profil.nama} foto={profil.foto_profil} className="size-12 text-base" />
          <div className="min-w-0 flex-1">
            <p className="text-[0.95rem] text-white/80">{sapaan()},</p>
            <p className="truncate text-xl font-bold">{profil.nama}</p>
          </div>
          <Link to="/app/warga/notifikasi" className="relative grid size-12 place-items-center rounded-xl bg-white/12" aria-label="Notifikasi">
            <Bell className="size-5" />
            {lencana.notif > 0 && <span className="absolute right-3 top-3 size-2.5 rounded-full bg-st-tolak ring-2 ring-hijau" />}
          </Link>
        </div>
        <p className="mt-4 inline-flex max-w-full items-center gap-2 rounded-full bg-white/10 px-3.5 py-2 text-[0.92rem]">
          <MapPin className="size-4 shrink-0 text-coklat-muda" aria-hidden="true" />
          <span className="truncate">{rtLabel(profil.rt)} · RW 05 · {profil.alamat}</span>
        </p>
        <dl className="mt-5 grid grid-cols-3 divide-x divide-abu-200 rounded-2xl bg-white py-4 text-center text-abu-900">
          {[
            ['Aktif', r.aktif, 'text-hijau'],
            ['Selesai', r.selesai, 'text-st-selesai'],
            ['Total', r.total, 'text-abu-900'],
          ].map(([l, n, w]) => (
            <div key={l}>
              <dd className={`text-[1.7rem] font-bold leading-none ${w}`}>{memuat ? '-' : n}</dd>
              <dt className="mt-1.5 text-sm text-abu-500">Pengaduan {l.toLowerCase()}</dt>
            </div>
          ))}
        </dl>
      </section>

      <div className="hidden lg:block">
        <KepalaHalaman jejak={`Warga · ${rtLabel(profil.rt)} · RW 05`} judul="Beranda" aksi={<Tombol as={Link} to="/app/warga/buat"><Plus className="size-5" />Buat Pengaduan</Tombol>} />
      </div>

      <Isi>
        <div className="grid gap-4 lg:grid-cols-3 2xl:grid-cols-[1.35fr_1fr_1fr_1fr]">
          <div className="flex flex-col justify-between gap-4 rounded-2xl bg-coklat-50 p-5 lg:col-span-3 lg:flex-row lg:items-center lg:bg-hijau lg:p-6 lg:text-white 2xl:col-span-1 2xl:flex-col 2xl:items-stretch">
            <div>
              <p className="hidden text-2xl font-bold lg:block">{sapaan()}, {namaDepan}</p>
              <p className="text-lg font-bold text-abu-900 lg:hidden">Ada masalah di lingkungan?</p>
              <p className="mt-1 text-[0.98rem] leading-relaxed text-abu-700 lg:mt-2 lg:text-white/85">
                <span className="hidden lg:inline">Ada masalah di lingkungan? </span>
                Laporkan dengan foto agar pengurus mudah menilai urgensinya.
              </p>
            </div>
            <Tombol as={Link} to="/app/warga/buat" varian="aksen" besar className="self-start max-lg:bg-hijau max-lg:text-white">
              <Plus className="size-5" /> Buat Pengaduan
            </Tombol>
          </div>
          <div className="hidden lg:contents">
            <KartuAngka Ikon={Clock3} nada="proses" label="Pengaduan aktif" nilai={memuat ? '-' : r.aktif} ket="Menunggu atau sedang ditangani" ke="/app/warga/pengaduan?status=aktif" />
            <KartuAngka Ikon={CheckCircle2} nada="selesai" label="Pengaduan selesai" nilai={memuat ? '-' : r.selesai} ket="Ditutup Pengurus RW" ke="/app/warga/pengaduan?status=selesai" />
            <KartuAngka Ikon={ClipboardList} nada="abu" label="Total pengaduan" nilai={memuat ? '-' : r.total} ket="Sejak akun aktif" ke="/app/warga/pengaduan" />
          </div>
        </div>

        <section className="mt-6 lg:rounded-2xl lg:border lg:border-abu-200 lg:bg-white lg:p-6">
          <div className="mb-4 flex items-center justify-between gap-3">
            <h2 className="text-lg font-bold text-abu-900">Pengaduan Terbaru</h2>
            {r.total > 0 && (
              <Link to="/app/warga/pengaduan" className="min-h-11 content-center px-1 font-semibold text-hijau hover:underline">
                Lihat semua
              </Link>
            )}
          </div>
          {galat ? (
            <GagalMuat ulang={muat} />
          ) : memuat ? (
            <Memuat baris={3} />
          ) : terbaru.length ? (
            <DaftarPengaduan daftar={terbaru} ke={(p) => `/app/warga/pengaduan/${p.id}`} />
          ) : (
            <Kosong
              judul="Belum ada pengaduan"
              isi="Laporkan sampah menumpuk, lampu gang padam, atau masalah lingkungan lain di sekitar rumah Anda."
              aksi={<Tombol as={Link} to="/app/warga/buat"><Plus className="size-5" />Buat Pengaduan Pertama</Tombol>}
            />
          )}
        </section>
        <CatatanWargaKu />
      </Isi>
    </>
  )
}
