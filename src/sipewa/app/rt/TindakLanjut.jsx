import { useState } from 'react'
import { useNavigate, useParams } from 'react-router'
import { Info, Send } from 'lucide-react'
import { useAuth, pesanGalat } from '../../AuthProvider'
import { supabase } from '../../../lib/supabase'
import { Field, Kartu, KotakInfo, TextArea, Tombol, formatTanggal, rtLabel } from '../../ui'
import { menungguTutup, unggahFoto } from '../../data'
import { Isi, KepalaHalaman, useKerangka } from '../Kerangka'
import { GagalMuat, Kosong, Memuat, OpsiKartu, PemilihFoto, RiwayatPenanganan, RincianPengaduan } from '../komponen'
import { useDetailPengaduan } from '../warga/DetailWarga'

function FormTindakLanjut({ p, selesaiSimpan }) {
  const { profil } = useAuth()
  const [catatan, setCatatan] = useState('')
  const [foto, setFoto] = useState([])
  const [pilihan, setPilihan] = useState('proses')
  const [galat, setGalat] = useState('')
  const [kirim, setKirim] = useState(false)
  const selesai = pilihan === 'selesai'

  const simpan = async (e) => {
    e.preventDefault()
    if (catatan.trim().length < 5) return setGalat('Tulis catatan tindakan, minimal 5 huruf.')
    setGalat('')
    setKirim(true)
    try {
      if (foto.length) await unggahFoto(foto, p.id, profil.id, 'hasil')
      const ubah = { status: 'diproses', catatan_terakhir: catatan.trim() }
      if (selesai) ubah.dilaporkan_selesai = new Date().toISOString()
      const { error } = await supabase.from('pengaduan').update(ubah).eq('id', p.id)
      if (error) throw error
      selesaiSimpan(selesai)
    } catch (err) {
      setGalat(err?.code === 'PGRST204' || err?.code === '42703' ? 'Database perlu diperbarui: jalankan supabase/pembaruan-dasbor.sql.' : pesanGalat(err))
      setKirim(false)
    }
  }

  return (
    <Kartu className="p-5 sm:p-6">
      <form onSubmit={simpan} noValidate className="grid gap-5">
        <h2 className="text-lg font-bold text-abu-900">Catat Tindak Lanjut</h2>
        <Field label="Catatan tindakan" wajib bantuan={`${catatan.length}/500 huruf. Tulis apa yang sudah dilakukan dan kapan.`}>
          {({ id }) => (
            <TextArea
              id={id}
              value={catatan}
              onChange={(e) => setCatatan(e.target.value)}
              maxLength={500}
              placeholder="Sampah sudah diangkut petugas kebersihan Kamis pagi. Lokasi sudah bersih."
            />
          )}
        </Field>
        <div>
          <p className="mb-2 text-sm font-semibold text-abu-900">Foto hasil penanganan</p>
          <PemilihFoto berkas={foto} ubah={setFoto} />
        </div>
        <fieldset className="grid gap-3">
          <legend className="mb-2 text-sm font-semibold text-abu-900">Status tindak lanjut</legend>
          <OpsiKartu nama="status-tl" nilai="proses" terpilih={pilihan} ubah={setPilihan} judul="Masih diproses" isi="Simpan catatan. Status tetap Diproses." />
          <OpsiKartu nama="status-tl" nilai="selesai" terpilih={pilihan} ubah={setPilihan} judul="Selesai ditangani" isi="Laporkan ke Pengurus RW 05 untuk ditutup." />
        </fieldset>
        <KotakInfo>Status menjadi Selesai setelah Pengurus RW menutup pengaduan. Warga mendapat notifikasi setiap catatan baru.</KotakInfo>
        {galat && <KotakInfo nada="bahaya">{galat}</KotakInfo>}
        <Tombol type="submit" besar memuat={kirim} disabled={kirim}>
          {!kirim && <Send className="size-5" />} {selesai ? 'Kirim Laporan ke RW' : 'Simpan Catatan'}
        </Tombol>
      </form>
    </Kartu>
  )
}

/** C2 · DC2 · Tindak lanjut pengaduan */
export default function TindakLanjut() {
  const { id } = useParams()
  const nav = useNavigate()
  const { profil } = useAuth()
  const { segarkan } = useKerangka()
  const { p, riwayat, memuat, galat, muat } = useDetailPengaduan(id)
  const [pesan, setPesan] = useState('')

  const bisaTindak = p && (p.status === 'didisposisikan' || (p.status === 'diproses' && !menungguTutup(p)))

  return (
    <>
      <KepalaHalaman
        jejak={`Pengurus ${rtLabel(profil.rt)} · Pengaduan Wilayah / Tindak Lanjut`}
        judul={p ? `Tindak Lanjut ${p.nomor_tiket}` : 'Tindak Lanjut'}
        kembali="/app/rt"
      />
      <Isi>
        {galat ? (
          <GagalMuat ulang={muat} />
        ) : memuat ? (
          <Memuat />
        ) : !p ? (
          <Kosong judul="Pengaduan tidak ditemukan" isi="Pengaduan ini tidak ada atau bukan wilayah RT Anda." />
        ) : (
          <div className="grid gap-5 lg:grid-cols-[1.25fr_1fr] lg:items-start">
            <RincianPengaduan p={p} tampilPelapor />
            <div className="grid gap-5">
              {pesan && (
                <KotakInfo nada="susu" Ikon={Info}>
                  {pesan}
                </KotakInfo>
              )}
              {bisaTindak ? (
                <FormTindakLanjut
                  key={riwayat?.length}
                  p={p}
                  selesaiSimpan={async (selesai) => {
                    setPesan(selesai ? 'Laporan selesai terkirim ke Pengurus RW 05.' : 'Catatan tersimpan dan warga sudah dikabari.')
                    await muat()
                    segarkan()
                    if (selesai) setTimeout(() => nav('/app/rt'), 1400)
                  }}
                />
              ) : (
                <KotakInfo nada={p.status === 'selesai' ? 'susu' : 'abu'}>
                  {p.status === 'baru' && 'Pengaduan ini belum didisposisikan Pengurus RW. Anda dapat menindaklanjuti setelah didisposisikan.'}
                  {menungguTutup(p) && `Dilaporkan selesai pada ${formatTanggal(p.dilaporkan_selesai, true)}. Menunggu Pengurus RW menutup pengaduan.`}
                  {p.status === 'selesai' && 'Pengaduan sudah ditutup Pengurus RW 05.'}
                  {p.status === 'ditolak' && 'Pengaduan ini tidak ditindaklanjuti.'}
                </KotakInfo>
              )}
              <RiwayatPenanganan p={p} riwayat={riwayat} />
            </div>
          </div>
        )}
      </Isi>
    </>
  )
}
