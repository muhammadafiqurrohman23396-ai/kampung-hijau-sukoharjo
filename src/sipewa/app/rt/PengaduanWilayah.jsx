import { Link, useSearchParams } from 'react-router'
import { AlertTriangle, CheckCircle2, Clock3, CornerUpRight, MessageSquareText, UserCheck } from 'lucide-react'
import { useAuth } from '../../AuthProvider'
import { Kartu, Tombol, formatTanggal, rtLabel } from '../../ui'
import { KOLOM_PENGADUAN, menungguTutup, perluPengingat, selisihHari, useMuat } from '../../data'
import { Isi, KepalaHalaman, useKerangka } from '../Kerangka'
import { DaftarPengaduan, GagalMuat, KartuAngka, Kosong, Memuat, TabSaring } from '../komponen'
import { PitaCari, cocokCari } from '../warga/PengaduanSaya'

const SARING = {
  semua: () => true,
  didisposisikan: (p) => p.status === 'didisposisikan',
  diproses: (p) => p.status === 'diproses' && !menungguTutup(p),
  menunggu: (p) => menungguTutup(p),
  baru: (p) => p.status === 'baru',
  selesai: (p) => p.status === 'selesai',
}

/** C1 · DC1 · Pengaduan wilayah RT */
export default function PengaduanWilayah() {
  const { profil } = useAuth()
  const { lencana } = useKerangka()
  const [param, setParam] = useSearchParams()
  const status = param.get('status') ?? 'semua'
  const q = param.get('q') ?? ''
  const { data, galat, memuat, muat } = useMuat(
    (db) => db.from('pengaduan').select(KOLOM_PENGADUAN).eq('rt', profil.rt).order('updated_at', { ascending: false }),
    [profil.rt]
  )
  const semua = data ?? []
  const telat = semua.filter(perluPengingat)
  const hitung = (k) => semua.filter(SARING[k]).length
  const pilihan = [
    ['semua', 'Semua'],
    ['didisposisikan', 'Perlu tindak lanjut'],
    ['diproses', 'Diproses'],
    ['menunggu', 'Menunggu ditutup'],
    ['baru', 'Belum didisposisikan'],
    ['selesai', 'Selesai'],
  ]
    .map(([nilai, label]) => ({ nilai, label, jumlah: hitung(nilai) }))
    .filter((o) => o.nilai === 'semua' || o.jumlah > 0 || o.nilai === status)
  const tampil = semua.filter(SARING[status] ?? SARING.semua).filter((p) => cocokCari(p, q))
  const ubah = (k, v) => {
    const n = new URLSearchParams(param)
    if (!v || v === 'semua') n.delete(k)
    else n.set(k, v)
    setParam(n, { replace: true })
  }

  const aksi = (p) => {
    const ke = `/app/rt/pengaduan/${p.id}`
    if (p.status === 'didisposisikan') return <Tombol as={Link} to={ke}>Tindak Lanjut</Tombol>
    if (p.status === 'diproses' && !menungguTutup(p)) return <Tombol as={Link} to={ke} varian="garis">Perbarui</Tombol>
    return <Tombol as={Link} to={ke} varian="garis">Lihat</Tombol>
  }

  return (
    <>
      <KepalaHalaman
        jejak={`Pengurus ${rtLabel(profil.rt)} · RW 05`}
        judul={`Pengaduan Wilayah ${rtLabel(profil.rt)}`}
        aksi={<Tombol as={Link} to="/app/rt/lisan"><MessageSquareText className="size-5" />Input Pengaduan Lisan</Tombol>}
      />
      <Isi>
        {telat.length > 0 && (
          <div className="mb-5 flex gap-3 rounded-2xl bg-coklat-50 p-4 text-[0.98rem] text-coklat-tua">
            <AlertTriangle className="mt-0.5 size-5 shrink-0 text-coklat" aria-hidden="true" />
            <p>
              <b>{telat.length} pengaduan</b> belum ditindaklanjuti lebih dari 3 hari sejak didisposisikan. Catat tindakan agar warga mendapat kabar.
            </p>
          </div>
        )}

        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">
          <KartuAngka Ikon={CornerUpRight} nada="disposisi" label="Perlu ditindaklanjuti" nilai={memuat ? '-' : hitung('didisposisikan')} ket="Didisposisikan oleh RW" />
          <KartuAngka Ikon={Clock3} nada="proses" label="Sedang diproses" nilai={memuat ? '-' : hitung('diproses')} ket="Catatan tindakan tersimpan" />
          <KartuAngka Ikon={CheckCircle2} nada="selesai" label="Menunggu ditutup RW" nilai={memuat ? '-' : hitung('menunggu')} ket="Sudah dilaporkan selesai" />
          <KartuAngka Ikon={UserCheck} nada="coklat" label="Akun menunggu verifikasi" nilai={lencana.verifikasi ?? '-'} ket="Cocokkan dengan KK" ke="/app/rt/verifikasi" />
        </div>

        <Kartu className="mt-5 p-4 sm:p-6">
          <div className="mb-5 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <h2 className="text-lg font-bold text-abu-900">Daftar Pengaduan</h2>
            <TabSaring pilihan={pilihan} aktif={status} ubah={(v) => ubah('status', v)} />
          </div>
          <PitaCari q={q} hapus={() => ubah('q', '')} />
          {galat ? (
            <GagalMuat ulang={muat} />
          ) : memuat ? (
            <Memuat />
          ) : tampil.length ? (
            <DaftarPengaduan
              daftar={tampil}
              ke={(p) => `/app/rt/pengaduan/${p.id}`}
              tampilPelapor
              aksi={aksi}
              kolomWaktu={{
                judul: 'Pembaruan',
                isi: (p) => (
                  <>
                    {formatTanggal(p.updated_at)}
                    {perluPengingat(p) ? (
                      <span className="mt-0.5 flex items-center gap-1 text-sm font-semibold text-coklat">
                        <AlertTriangle className="size-3.5" aria-hidden="true" /> {selisihHari(p.updated_at)} hari
                      </span>
                    ) : (
                      menungguTutup(p) && <span className="mt-0.5 block text-sm text-abu-500">Dilaporkan selesai</span>
                    )}
                  </>
                ),
              }}
            />
          ) : (
            <Kosong
              judul={semua.length ? 'Tidak ada yang cocok' : 'Belum ada pengaduan di wilayah ini'}
              isi={semua.length ? 'Coba pilih penyaring lain atau hapus pencarian.' : 'Pengaduan yang didisposisikan Pengurus RW akan tampil di sini.'}
            />
          )}
        </Kartu>
      </Isi>
    </>
  )
}
