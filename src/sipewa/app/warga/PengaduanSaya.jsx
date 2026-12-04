import { useMemo } from 'react'
import { Link, useSearchParams } from 'react-router'
import { Plus, Search, X } from 'lucide-react'
import { useAuth } from '../../AuthProvider'
import { Kartu, Tombol, rtLabel } from '../../ui'
import { KOLOM_PENGADUAN, useMuat } from '../../data'
import { Isi, KepalaHalaman } from '../Kerangka'
import { DaftarPengaduan, GagalMuat, Kosong, Memuat, TabSaring } from '../komponen'
import { CatatanWargaKu } from './BerandaWarga'

export const SARING_STATUS = {
  semua: () => true,
  aktif: (p) => ['baru', 'didisposisikan', 'diproses'].includes(p.status),
  baru: (p) => p.status === 'baru',
  didisposisikan: (p) => p.status === 'didisposisikan',
  diproses: (p) => p.status === 'diproses',
  selesai: (p) => p.status === 'selesai',
  ditolak: (p) => p.status === 'ditolak',
}

export const cocokCari = (p, q) => {
  if (!q) return true
  const t = q.toLowerCase()
  return [p.nomor_tiket, p.judul, p.lokasi, p.pelapor?.nama, p.nama_pelapor].some((x) => x?.toLowerCase().includes(t))
}

/** Pita "hasil pencarian" yang bisa dihapus. */
export function PitaCari({ q, hapus }) {
  if (!q) return null
  return (
    <p className="mb-4 flex flex-wrap items-center gap-2 text-[0.95rem] text-abu-700">
      <Search className="size-4" aria-hidden="true" /> Hasil pencarian <b>"{q}"</b>
      <button type="button" onClick={hapus} className="inline-flex min-h-9 items-center gap-1 rounded-full bg-abu-100 px-3 text-sm font-semibold hover:bg-abu-200">
        <X className="size-4" /> Hapus
      </button>
    </p>
  )
}

/** B4 · DB1 · Pengaduan Saya */
export default function PengaduanSaya() {
  const { profil } = useAuth()
  const [param, setParam] = useSearchParams()
  const status = param.get('status') ?? 'semua'
  const q = param.get('q') ?? ''
  const { data, galat, memuat, muat } = useMuat(
    (db) => db.from('pengaduan').select(KOLOM_PENGADUAN).eq('pelapor_id', profil.id).order('created_at', { ascending: false }),
    [profil.id]
  )
  const semua = data ?? []
  const pilihan = useMemo(
    () =>
      [
        ['semua', 'Semua'],
        ['aktif', 'Aktif'],
        ['didisposisikan', 'Didisposisikan'],
        ['diproses', 'Diproses'],
        ['selesai', 'Selesai'],
        ['ditolak', 'Ditolak'],
      ]
        .map(([nilai, label]) => ({ nilai, label, jumlah: semua.filter(SARING_STATUS[nilai]).length }))
        .filter((o) => o.nilai === 'semua' || o.jumlah > 0 || o.nilai === status),
    [semua, status]
  )
  const tampil = semua.filter(SARING_STATUS[status] ?? SARING_STATUS.semua).filter((p) => cocokCari(p, q))
  const ubah = (k, v) => {
    const n = new URLSearchParams(param)
    if (!v || v === 'semua') n.delete(k)
    else n.set(k, v)
    setParam(n, { replace: true })
  }

  return (
    <>
      <KepalaHalaman
        jejak={`Warga · ${rtLabel(profil.rt)} · RW 05`}
        judul="Pengaduan Saya"
        aksi={<Tombol as={Link} to="/app/warga/buat"><Plus className="size-5" />Buat Pengaduan</Tombol>}
      />
      <Isi>
        <Kartu className="p-4 sm:p-6">
          <div className="mb-5 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <h2 className="text-lg font-bold text-abu-900">Riwayat Pengaduan</h2>
            <TabSaring pilihan={pilihan} aktif={status} ubah={(v) => ubah('status', v)} />
          </div>
          <PitaCari q={q} hapus={() => ubah('q', '')} />
          {galat ? (
            <GagalMuat ulang={muat} />
          ) : memuat ? (
            <Memuat />
          ) : tampil.length ? (
            <DaftarPengaduan daftar={tampil} ke={(p) => `/app/warga/pengaduan/${p.id}`} />
          ) : (
            <Kosong
              judul={semua.length ? 'Tidak ada yang cocok' : 'Belum ada pengaduan'}
              isi={semua.length ? 'Coba pilih penyaring lain atau hapus pencarian.' : 'Pengaduan yang Anda kirim akan tampil di sini beserta statusnya.'}
              aksi={!semua.length && <Tombol as={Link} to="/app/warga/buat"><Plus className="size-5" />Buat Pengaduan</Tombol>}
            />
          )}
        </Kartu>
        <CatatanWargaKu />
      </Isi>
    </>
  )
}
