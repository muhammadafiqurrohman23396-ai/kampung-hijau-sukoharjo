import { useState } from 'react'
import { Trash2 } from 'lucide-react'
import { pesanGalat } from '../../AuthProvider'
import { supabase, BUCKET_FOTO } from '../../../lib/supabase'
import { KotakInfo, Tombol } from '../../ui'
import { Modal } from '../komponen'

/** Hanya pengaduan yang sudah ditutup (selesai) atau ditolak yang boleh dihapus Pengurus RW. */
export const bisaDihapus = (p) => p && ['selesai', 'ditolak'].includes(p.status)

/** Konfirmasi hapus pengaduan beserta riwayat, notifikasi, dan fotonya. */
export function ModalHapus({ p, tutup, selesai }) {
  const [kirim, setKirim] = useState(false)
  const [galat, setGalat] = useState('')

  const hapus = async () => {
    setKirim(true)
    setGalat('')
    try {
      const { data: foto } = await supabase.from('foto_pengaduan').select('path').eq('pengaduan_id', p.id)
      const { data, error } = await supabase.from('pengaduan').delete().eq('id', p.id).select('id')
      if (error) throw error
      // tidak ada baris terhapus = aturan hapus belum dipasang di database
      if (!data?.length) {
        setGalat('Pengaduan belum bisa dihapus. Jalankan file supabase/pembaruan-hapus.sql di SQL Editor Supabase.')
        setKirim(false)
        return
      }
      if (foto?.length) await supabase.storage.from(BUCKET_FOTO).remove(foto.map((f) => f.path))
      selesai(p)
    } catch (err) {
      setGalat(pesanGalat(err))
      setKirim(false)
    }
  }

  return (
    <Modal buka={Boolean(p)} tutup={tutup} judul="Hapus pengaduan">
      {p && (
        <div className="grid gap-4">
          <p className="text-abu-700">
            Pengaduan <b className="tabular-nums text-abu-900">{p.nomor_tiket}</b> · {p.judul} akan dihapus permanen.
          </p>
          <KotakInfo nada="bahaya" Ikon={Trash2}>
            Foto, riwayat penanganan, dan notifikasinya ikut terhapus. Pengaduan ini juga hilang dari daftar pelapor dan rekap bulanan. Tindakan ini tidak dapat dibatalkan.
          </KotakInfo>
          {galat && <KotakInfo nada="bahaya">{galat}</KotakInfo>}
          <div className="grid grid-cols-2 gap-3">
            <Tombol type="button" varian="garis" onClick={tutup} data-fokus>Batal</Tombol>
            <Tombol type="button" onClick={hapus} memuat={kirim} disabled={kirim} className="bg-st-tolak hover:bg-st-tolak/90">
              {!kirim && <Trash2 className="size-5" />} Hapus Permanen
            </Tombol>
          </div>
        </div>
      )}
    </Modal>
  )
}
