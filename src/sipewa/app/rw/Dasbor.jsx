import { Link } from 'react-router'
import { AlertTriangle, CheckCircle2, Clock3, Inbox, Timer, UserCheck } from 'lucide-react'
import { useAuth } from '../../AuthProvider'
import { KATEGORI, Kartu, Tombol, rtLabel } from '../../ui'
import { KOLOM_PENGADUAN, menungguTutup, perluPengingat, sapaan, useMuat } from '../../data'
import { Isi, KepalaHalaman } from '../Kerangka'
import { DaftarPengaduan, GagalMuat, KartuAngka, Kosong, Memuat } from '../komponen'

const RT = [1, 2, 3, 4, 5, 6, 7, 8]

/** Batang mendatar sederhana: bagian aktif (coklat) dan selesai (hijau). */
function BatangRt({ label, aktif, selesai, maks, ke }) {
  const total = aktif + selesai
  return (
    <Link to={ke} className="grid grid-cols-[64px_1fr_40px] items-center gap-3 rounded-lg py-1.5 hover:bg-abu-50">
      <span className="text-[0.95rem] font-semibold text-abu-700">{label}</span>
      <span className="flex h-3.5 overflow-hidden rounded-full bg-abu-100" aria-hidden="true">
        <span className="bg-coklat-muda" style={{ width: `${(aktif / maks) * 100}%` }} />
        <span className="bg-hijau-sedang" style={{ width: `${(selesai / maks) * 100}%` }} />
      </span>
      <span className="text-right text-[0.95rem] font-semibold text-abu-900">{total}</span>
    </Link>
  )
}

export const rataLama = (daftar) => {
  const s = daftar.filter((p) => p.status === 'selesai')
  if (!s.length) return null
  const hari = s.reduce((n, p) => n + (new Date(p.updated_at) - new Date(p.created_at)) / 86400000, 0) / s.length
  return hari < 1 ? `${Math.max(1, Math.round(hari * 24))} jam` : `${hari.toFixed(1).replace('.', ',')} hari`
}

/** D1 · DD1 · Dasbor Pengurus RW */
export default function Dasbor() {
  const { profil } = useAuth()
  const { data, galat, memuat, muat } = useMuat(
    (db) => db.from('pengaduan').select(KOLOM_PENGADUAN).order('created_at', { ascending: false }),
    []
  )
  const { data: akun } = useMuat((db) => db.from('profiles').select('status, peran').eq('peran', 'warga'), [])
  const semua = data ?? []
  const bulanIni = new Date()
  bulanIni.setDate(1)
  bulanIni.setHours(0, 0, 0, 0)

  const baru = semua.filter((p) => p.status === 'baru')
  const tutup = semua.filter(menungguTutup)
  const ditangani = semua.filter((p) => ['didisposisikan', 'diproses'].includes(p.status) && !menungguTutup(p))
  const selesaiBulan = semua.filter((p) => p.status === 'selesai' && new Date(p.updated_at) >= bulanIni)
  const telat = semua.filter(perluPengingat)
  const perlu = [...tutup, ...baru].slice(0, 6)

  const perRt = RT.map((n) => {
    const x = semua.filter((p) => p.rt === n)
    return { n, aktif: x.filter((p) => !['selesai', 'ditolak'].includes(p.status)).length, selesai: x.filter((p) => p.status === 'selesai').length }
  })
  const maksRt = Math.max(1, ...perRt.map((r) => r.aktif + r.selesai))
  const perKat = Object.entries(KATEGORI).map(([k, v]) => ({ k, ...v, n: semua.filter((p) => p.kategori === k).length }))
  const maksKat = Math.max(1, ...perKat.map((k) => k.n))
  const menunggu = (akun ?? []).filter((a) => a.status === 'menunggu').length
  const wargaAktif = (akun ?? []).filter((a) => a.status === 'aktif').length

  return (
    <>
      <KepalaHalaman jejak={`${profil.jabatan || 'Pengurus RW 05'} · Kampung Hijau Sukoharjo`} judul="Dasbor" />
      <Isi>
        <p className="mb-5 text-lg text-abu-700">
          {sapaan()}, <b className="text-abu-900">{profil.nama.split(' ').slice(0, 2).join(' ')}</b>.{' '}
          {memuat ? '' : perlu.length ? `Ada ${perlu.length} pengaduan menunggu keputusan Anda.` : 'Semua pengaduan sudah tertangani.'}
        </p>

        {galat ? (
          <GagalMuat ulang={muat} />
        ) : (
          <>
            <div className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">
              <KartuAngka Ikon={Inbox} nada="baru" label="Perlu disposisi" nilai={memuat ? '-' : baru.length} ket="Pengaduan baru masuk" ke="/app/rw/pengaduan?status=baru" />
              <KartuAngka Ikon={CheckCircle2} nada="selesai" label="Perlu ditutup" nilai={memuat ? '-' : tutup.length} ket="Dilaporkan selesai oleh RT" ke="/app/rw/pengaduan?status=tinjau" />
              <KartuAngka Ikon={Clock3} nada="proses" label="Sedang ditangani RT" nilai={memuat ? '-' : ditangani.length} ket={telat.length ? `${telat.length} lewat 3 hari` : 'Semua sesuai jadwal'} ke="/app/rw/pengaduan?status=didisposisikan" />
              <KartuAngka Ikon={Timer} nada="abu" label="Rata-rata penanganan" nilai={memuat ? '-' : rataLama(semua) ?? '-'} ket={`${selesaiBulan.length} selesai bulan ini`} ke="/app/rw/rekap" />
            </div>

            {telat.length > 0 && (
              <div className="mt-5 flex gap-3 rounded-2xl bg-coklat-50 p-4 text-[0.98rem] text-coklat-tua">
                <AlertTriangle className="mt-0.5 size-5 shrink-0 text-coklat" aria-hidden="true" />
                <p>
                  <b>{telat.length} pengaduan</b> belum diperbarui RT lebih dari 3 hari:{' '}
                  {[...new Set(telat.map((p) => rtLabel(p.rt)))].join(', ')}. Pengurus RT terkait sudah melihat pengingat di dasbornya.
                </p>
              </div>
            )}

            <div className="mt-5 grid gap-5">
              <Kartu className="p-4 sm:p-6">
                <div className="mb-4 flex items-center justify-between gap-3">
                  <h2 className="text-lg font-bold text-abu-900">Perlu tindakan Anda</h2>
                  <Link to="/app/rw/pengaduan" className="min-h-11 content-center font-semibold text-hijau hover:underline">Lihat semua</Link>
                </div>
                {memuat ? (
                  <Memuat baris={3} />
                ) : perlu.length ? (
                  <DaftarPengaduan
                    daftar={perlu}
                    ke={(p) => `/app/rw/pengaduan/${p.id}`}
                    tampilPelapor
                    tampilRt
                    aksi={(p) =>
                      menungguTutup(p) ? (
                        <Tombol as={Link} to={`/app/rw/pengaduan/${p.id}`} varian="aksen">Tinjau</Tombol>
                      ) : (
                        <Tombol as={Link} to={`/app/rw/pengaduan/${p.id}`}>Disposisikan</Tombol>
                      )
                    }
                  />
                ) : (
                  <Kosong judul="Tidak ada yang menunggu" isi="Pengaduan baru dan laporan selesai dari RT akan muncul di sini." />
                )}
              </Kartu>

              <div className="grid gap-5 lg:grid-cols-2 xl:grid-cols-3 xl:items-start">
                <Kartu className="p-4 sm:p-6">
                  <h2 className="text-lg font-bold text-abu-900">Pengaduan per RT</h2>
                  <p className="mb-3 mt-1 flex flex-wrap gap-4 text-sm text-abu-500">
                    <span className="flex items-center gap-1.5"><span className="size-2.5 rounded-full bg-coklat-muda" />Masih berjalan</span>
                    <span className="flex items-center gap-1.5"><span className="size-2.5 rounded-full bg-hijau-sedang" />Selesai</span>
                  </p>
                  {perRt.map((r) => (
                    <BatangRt key={r.n} label={rtLabel(r.n)} aktif={r.aktif} selesai={r.selesai} maks={maksRt} ke={`/app/rw/pengaduan?rt=${r.n}`} />
                  ))}
                </Kartu>
                <Kartu className="p-4 sm:p-6">
                  <h2 className="mb-3 text-lg font-bold text-abu-900">Menurut kategori</h2>
                  <ul className="grid gap-3">
                    {perKat.map(({ k, label, Ikon, kelas, n }) => (
                      <li key={k} className="grid grid-cols-[auto_1fr_32px] items-center gap-3">
                        <span className={`grid size-9 place-items-center rounded-lg ${kelas}`}><Ikon className="size-4" aria-hidden="true" /></span>
                        <span>
                          <span className="block text-[0.95rem] font-semibold text-abu-900">{label}</span>
                          <span className="mt-1 block h-2 overflow-hidden rounded-full bg-abu-100">
                            <span className="block h-full rounded-full bg-hijau-sedang" style={{ width: `${(n / maksKat) * 100}%` }} />
                          </span>
                        </span>
                        <span className="text-right font-semibold text-abu-900">{n}</span>
                      </li>
                    ))}
                  </ul>
                </Kartu>
                <KartuAngka Ikon={UserCheck} nada="coklat" label="Akun warga" nilai={wargaAktif} ket={menunggu ? `${menunggu} menunggu verifikasi RT` : 'Tidak ada yang menunggu'} ke="/app/rw/data" />
              </div>
            </div>
          </>
        )}
      </Isi>
    </>
  )
}
