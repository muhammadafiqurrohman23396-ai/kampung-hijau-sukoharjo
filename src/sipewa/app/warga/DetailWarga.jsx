import { useParams } from 'react-router'
import { KotakInfo } from '../../ui'
import { KOLOM_PENGADUAN, useMuat } from '../../data'
import { Isi, KepalaHalaman } from '../Kerangka'
import { GagalMuat, Kosong, Memuat, RiwayatPenanganan, RincianPengaduan } from '../komponen'
import { TombolSalin } from './Terkirim'

/** Ambil satu pengaduan + riwayatnya (dipakai ketiga peran). */
export function useDetailPengaduan(id) {
  const p = useMuat((db) => db.from('pengaduan').select(KOLOM_PENGADUAN).eq('id', id).maybeSingle(), [id])
  const r = useMuat((db) => db.from('riwayat_status').select('*').eq('pengaduan_id', id).order('created_at'), [id])
  return { p: p.data, riwayat: r.data, memuat: p.memuat, galat: p.galat, muat: () => Promise.all([p.muat(true), r.muat(true)]) }
}

/** B5 · DB3 · Detail pengaduan (warga) */
export default function DetailWarga() {
  const { id } = useParams()
  const { p, riwayat, memuat, galat, muat } = useDetailPengaduan(id)

  return (
    <>
      <KepalaHalaman
        jejak="Warga · Pengaduan Saya / Detail"
        judul={p?.nomor_tiket ?? 'Detail Pengaduan'}
        kembali="/app/warga/pengaduan"
        aksi={p && <TombolSalin teks={p.nomor_tiket} label="Salin Nomor Tiket" />}
      />
      <Isi>
        {galat ? (
          <GagalMuat ulang={muat} />
        ) : memuat ? (
          <Memuat />
        ) : !p ? (
          <Kosong judul="Pengaduan tidak ditemukan" isi="Pengaduan ini tidak ada atau bukan milik akun Anda." />
        ) : (
          <div className="grid gap-5 lg:grid-cols-[1.4fr_1fr] lg:items-start">
            <div className="grid gap-4">
              {p.status === 'ditolak' && (
                <KotakInfo nada="bahaya">
                  <b>Pengaduan tidak dapat ditindaklanjuti.</b> {p.catatan_terakhir}
                </KotakInfo>
              )}
              <RincianPengaduan p={p} />
            </div>
            <RiwayatPenanganan p={p} riwayat={riwayat} />
          </div>
        )}
      </Isi>
    </>
  )
}
