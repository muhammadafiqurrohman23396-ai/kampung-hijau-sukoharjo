import { useState } from 'react'
import { BookOpen, Camera, ChevronRight, ImageIcon, Info, KeyRound, LogOut, Phone, ShieldCheck, Trash2 } from 'lucide-react'
import { useAuth, pesanGalat } from '../AuthProvider'
import { supabase } from '../../lib/supabase'
import { Avatar, Field, Input, Kartu, KotakInfo, LencanaStatus, Tombol, rtLabel, samarkanNik } from '../ui'
import { potongPersegi } from '../data'
import { Isi, KepalaHalaman, NAMA_PERAN, useKerangka } from './Kerangka'
import { Baris, Modal } from './komponen'
import { useSumberFoto } from './Kamera'
import { samarkanTelepon } from './rw/DataWarga'

const PANDUAN = {
  warga: [
    'Tekan Buat Pengaduan (tombol tengah di HP), pilih kategori, tulis judul, lokasi, dan uraian, lalu tambahkan foto bila ada.',
    'Simpan nomor tiket yang muncul. Pengurus RW memeriksa lalu meneruskan ke pengurus RT Anda.',
    'Pantau status di menu Pengaduan Saya. Setiap perubahan dikirim ke menu Notifikasi.',
    'Masalah jalan raya, PDAM, atau PLN dilaporkan melalui aplikasi WargaKu milik pemerintah kota.',
  ],
  rt: [
    'Pengaduan yang didisposisikan Pengurus RW muncul di Pengaduan Wilayah dengan tombol Tindak Lanjut.',
    'Catat tindakan dan unggah foto hasil. Pilih Selesai ditangani bila pekerjaan tuntas agar Pengurus RW bisa menutupnya.',
    'Periksa pendaftar baru di Verifikasi Akun dan cocokkan dengan Kartu Keluarga.',
    'Warga tanpa HP: catat pengaduannya di Input Pengaduan Lisan lalu sampaikan nomor tiketnya.',
  ],
  rw: [
    'Pengaduan baru masuk ke Pengurus RW. Disposisikan ke RT sesuai alamat, atau tolak bila bukan kewenangan RT/RW.',
    'Bila RT melaporkan selesai, periksa foto sebelum dan sesudah lalu tutup pengaduan atau kembalikan ke RT.',
    'Rekap Bulanan dapat diunduh sebagai PDF untuk rapat pengurus.',
    'Data Warga & Pengurus dipakai untuk mengganti ketua RT atau menonaktifkan akun.',
  ],
}

function UbahSandi({ tutup }) {
  const [sandi, setSandi] = useState('')
  const [ulang, setUlang] = useState('')
  const [galat, setGalat] = useState('')
  const [ok, setOk] = useState(false)
  const [kirim, setKirim] = useState(false)
  const simpan = async (e) => {
    e.preventDefault()
    if (sandi.length < 8) return setGalat('Kata sandi minimal 8 karakter.')
    if (sandi !== ulang) return setGalat('Kedua kata sandi belum sama.')
    setKirim(true)
    const { error } = await supabase.auth.updateUser({ password: sandi })
    setKirim(false)
    if (error) return setGalat(pesanGalat(error))
    setOk(true)
  }
  if (ok)
    return (
      <div className="grid gap-4">
        <KotakInfo nada="susu" Ikon={ShieldCheck}>Kata sandi sudah diganti. Gunakan kata sandi baru saat masuk berikutnya.</KotakInfo>
        <Tombol onClick={tutup}>Selesai</Tombol>
      </div>
    )
  return (
    <form onSubmit={simpan} className="grid gap-4">
      <Field label="Kata sandi baru" bantuan="Minimal 8 karakter.">{({ id }) => <Input id={id} type="password" autoComplete="new-password" value={sandi} onChange={(e) => setSandi(e.target.value)} />}</Field>
      <Field label="Ulangi kata sandi baru">{({ id }) => <Input id={id} type="password" autoComplete="new-password" value={ulang} onChange={(e) => setUlang(e.target.value)} />}</Field>
      {galat && <KotakInfo nada="bahaya">{galat}</KotakInfo>}
      <div className="grid grid-cols-2 gap-3">
        <Tombol type="button" varian="garis" onClick={tutup}>Batal</Tombol>
        <Tombol type="submit" memuat={kirim} disabled={kirim}>Simpan</Tombol>
      </div>
    </form>
  )
}

function UbahKontak({ tutup }) {
  const { profil, muatUlangProfil } = useAuth()
  const [telepon, setTelepon] = useState(profil.telepon ?? '')
  const [alamat, setAlamat] = useState(profil.alamat ?? '')
  const [galat, setGalat] = useState('')
  const [kirim, setKirim] = useState(false)
  const simpan = async (e) => {
    e.preventDefault()
    const t = telepon.replace(/\D/g, '')
    if (t && (t.length < 10 || t.length > 13)) return setGalat('Nomor telepon 10 sampai 13 angka.')
    setKirim(true)
    const { error } = await supabase.from('profiles').update({ telepon: telepon.trim() || null, alamat: alamat.trim() || null }).eq('id', profil.id)
    setKirim(false)
    if (error) return setGalat(pesanGalat(error))
    await muatUlangProfil()
    tutup()
  }
  return (
    <form onSubmit={simpan} className="grid gap-4">
      <Field label="Nomor telepon">{({ id }) => <Input id={id} inputMode="tel" value={telepon} onChange={(e) => setTelepon(e.target.value)} />}</Field>
      <Field label="Alamat rumah">{({ id }) => <Input id={id} value={alamat} onChange={(e) => setAlamat(e.target.value)} />}</Field>
      <KotakInfo>Nama, NIK, dan RT hanya dapat diubah pengurus. Hubungi pengurus RT bila ada yang keliru.</KotakInfo>
      {galat && <KotakInfo nada="bahaya">{galat}</KotakInfo>}
      <div className="grid grid-cols-2 gap-3">
        <Tombol type="button" varian="garis" onClick={tutup}>Batal</Tombol>
        <Tombol type="submit" memuat={kirim} disabled={kirim}>Simpan</Tombol>
      </div>
    </form>
  )
}

const pesanFotoProfil = (e) => {
  const m = String(e?.message ?? '').toLowerCase()
  if (e?.code === 'PGRST204' || e?.code === '42703' || m.includes('bucket not found') || m.includes('foto_profil'))
    return 'Fitur foto profil belum aktif. Jalankan file supabase/pembaruan-foto-profil.sql di SQL Editor Supabase.'
  return e?.message?.includes('JPG') ? e.message : pesanGalat(e)
}

/** Pilih foto dari kamera atau galeri, pratinjau bulat, lalu simpan. */
function UbahFotoProfil({ tutup }) {
  const { profil, muatUlangProfil } = useAuth()
  const [baru, setBaru] = useState(null)
  const [kirim, setKirim] = useState(false)
  const [galat, setGalat] = useState('')
  const sumber = useSumberFoto({
    hadap: 'user',
    onFiles: async ([f]) => {
      setGalat('')
      try {
        const kecil = await potongPersegi(f)
        setBaru({ file: kecil, url: URL.createObjectURL(kecil) })
      } catch (e) {
        setGalat(pesanFotoProfil(e))
      }
    },
  })

  const simpan = async (hapus = false) => {
    setKirim(true)
    setGalat('')
    try {
      let path = null
      if (!hapus) {
        path = `${profil.id}/${Date.now()}.jpg`
        const { error } = await supabase.storage.from('foto-profil').upload(path, baru.file, { contentType: 'image/jpeg' })
        if (error) throw error
      }
      const { error } = await supabase.from('profiles').update({ foto_profil: path }).eq('id', profil.id)
      if (error) throw error
      if (profil.foto_profil) await supabase.storage.from('foto-profil').remove([profil.foto_profil])
      await muatUlangProfil()
      tutup()
    } catch (e) {
      setGalat(pesanFotoProfil(e))
      setKirim(false)
    }
  }

  return (
    <div className="grid gap-5">
      <div className="mx-auto">
        {baru ? (
          <img src={baru.url} alt="Pratinjau foto profil" className="size-40 rounded-full object-cover ring-4 ring-susu" />
        ) : (
          <Avatar nama={profil.nama} foto={profil.foto_profil} className="size-40 text-5xl" />
        )}
      </div>
      {baru ? (
        <div className="grid grid-cols-2 gap-3">
          <Tombol varian="garis" besar onClick={() => setBaru(null)} disabled={kirim}>Pilih lagi</Tombol>
          <Tombol besar onClick={() => simpan(false)} memuat={kirim} disabled={kirim}>Simpan Foto</Tombol>
        </div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2">
          <Tombol besar onClick={sumber.bukaKamera}><Camera className="size-5" />Ambil foto</Tombol>
          <Tombol besar varian="garis" onClick={sumber.bukaGaleri}><ImageIcon className="size-5" />Dari galeri</Tombol>
          {profil.foto_profil && (
            <Tombol varian="bahaya" className="sm:col-span-2" onClick={() => simpan(true)} memuat={kirim} disabled={kirim}>
              <Trash2 className="size-5" /> Hapus foto profil
            </Tombol>
          )}
        </div>
      )}
      <p className="text-center text-sm text-abu-500">Foto dipotong bulat otomatis. Foto profil terlihat oleh pengurus RT dan RW.</p>
      {galat && <KotakInfo nada="bahaya">{galat}</KotakInfo>}
      {sumber.elemen}
    </div>
  )
}

function BarisMenu({ Ikon, judul, isi, onClick }) {
  return (
    <button type="button" onClick={onClick} className="flex w-full items-center gap-4 rounded-xl px-2 py-4 text-left hover:bg-abu-50">
      <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-abu-100 text-hijau"><Ikon className="size-5" aria-hidden="true" /></span>
      <span className="min-w-0 flex-1">
        <span className="block font-semibold text-abu-900">{judul}</span>
        <span className="block text-sm text-abu-500">{isi}</span>
      </span>
      <ChevronRight className="size-5 text-abu-400" aria-hidden="true" />
    </button>
  )
}

/** E1 · E2 · E3 · Profil (semua peran) */
export default function Profil() {
  const { profil } = useAuth()
  const { keluar } = useKerangka()
  const [modal, setModal] = useState(null)
  const wilayah = profil.peran === 'rw' ? 'RW 05' : `${rtLabel(profil.rt)} · RW 05`
  const sebutan = profil.peran === 'warga' ? 'Warga' : profil.jabatan || NAMA_PERAN[profil.peran]

  return (
    <>
      <KepalaHalaman jejak={`${NAMA_PERAN[profil.peran]} · ${wilayah} · Profil`} judul="Profil Saya" cari={false} />
      <Isi>
        <div className="grid gap-5 lg:grid-cols-[360px_1fr] lg:items-start">
          <Kartu className="p-6 text-center">
            <div className="relative mx-auto w-fit">
              <Avatar nama={profil.nama} foto={profil.foto_profil} className="size-28 text-4xl" />
              <button
                type="button"
                onClick={() => setModal('foto')}
                className="absolute -bottom-1 -right-1 grid size-11 place-items-center rounded-full border-4 border-white bg-hijau text-white shadow hover:bg-hijau-sedang"
                aria-label="Ganti foto profil"
              >
                <Camera className="size-5" />
              </button>
            </div>
            <button type="button" onClick={() => setModal('foto')} className="mt-2 min-h-10 rounded-lg px-3 text-sm font-semibold text-hijau hover:bg-susu-50">
              {profil.foto_profil ? 'Ganti foto profil' : 'Pasang foto profil'}
            </button>
            <p className="mt-4 text-xl font-bold text-abu-900">{profil.nama}</p>
            <span className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-abu-100 px-3 py-1 text-sm font-semibold text-abu-700">
              <ShieldCheck className="size-4" aria-hidden="true" /> {sebutan}
            </span>
            <p className="mt-3 text-abu-500">{wilayah}{profil.alamat ? ` · ${profil.alamat}` : ''}</p>
            <Tombol varian="bahaya" penuh className="mt-5" onClick={keluar}>
              <LogOut className="size-5" /> Keluar
            </Tombol>
          </Kartu>

          <div className="grid gap-5">
            <Kartu className="p-5 sm:p-6">
              <h2 className="text-lg font-bold text-abu-900">Data akun</h2>
              <dl className="mt-4 grid gap-4 text-[0.98rem]">
                <Baris label="Nama pengguna" nilai={profil.username} />
                {profil.nik && <Baris label="NIK" nilai={<span className="tabular-nums">{samarkanNik(profil.nik)}</span>} />}
                <Baris label="Telepon" nilai={<span className="tabular-nums">{samarkanTelepon(profil.telepon)}</span>} />
                <Baris label="Wilayah" nilai={wilayah} />
                <Baris label="Status akun" nilai={<LencanaStatus status={profil.status} />} />
              </dl>
            </Kartu>
            <Kartu className="p-3 sm:p-4">
              <h2 className="px-2 pb-1 pt-2 text-lg font-bold text-abu-900">Pengaturan & bantuan</h2>
              <div className="divide-y divide-abu-200">
                <BarisMenu Ikon={KeyRound} judul="Ubah kata sandi" isi="Gunakan minimal 8 karakter" onClick={() => setModal('sandi')} />
                <BarisMenu Ikon={Phone} judul="Ubah telepon & alamat" isi="Agar pengurus mudah menghubungi Anda" onClick={() => setModal('kontak')} />
                <BarisMenu Ikon={BookOpen} judul="Buku panduan pengguna" isi="Cara memakai SIPEWA" onClick={() => setModal('panduan')} />
                <BarisMenu Ikon={Info} judul="Tentang SIPEWA" isi="Versi 1.0 · RW 05 Kecamatan Sukoharjo" onClick={() => setModal('tentang')} />
              </div>
            </Kartu>
          </div>
        </div>
      </Isi>

      <Modal buka={modal === 'foto'} tutup={() => setModal(null)} judul="Foto profil">
        <UbahFotoProfil tutup={() => setModal(null)} />
      </Modal>
      <Modal buka={modal === 'sandi'} tutup={() => setModal(null)} judul="Ubah kata sandi">
        <UbahSandi tutup={() => setModal(null)} />
      </Modal>
      <Modal buka={modal === 'kontak'} tutup={() => setModal(null)} judul="Ubah telepon & alamat">
        <UbahKontak tutup={() => setModal(null)} />
      </Modal>
      <Modal buka={modal === 'panduan'} tutup={() => setModal(null)} judul="Buku panduan pengguna">
        <ul className="grid gap-3">
          {PANDUAN[profil.peran].map((t) => (
            <li key={t} className="flex gap-3 rounded-2xl bg-abu-50 p-4 text-abu-700">
              <span className="mt-2 size-2 shrink-0 rounded-full bg-coklat-muda" aria-hidden="true" />
              {t}
            </li>
          ))}
        </ul>
      </Modal>
      <Modal buka={modal === 'tentang'} tutup={() => setModal(null)} judul="Tentang SIPEWA">
        <div className="grid gap-3 text-abu-700">
          <p><b className="text-abu-900">SIPEWA</b> (Sistem Informasi Pengaduan Warga) adalah kanal resmi pengaduan lingkungan RW 05 Kampung Hijau Sukoharjo, Surabaya.</p>
          <p>Data pribadi warga hanya dapat dilihat pengurus RT dan RW sesuai wilayahnya, sejalan dengan UU Pelindungan Data Pribadi.</p>
          <p className="text-sm text-abu-500">Versi 1.0 · Tugas Manajemen Proyek Bisnis Digital, Universitas Negeri Surabaya 2026.</p>
        </div>
      </Modal>
    </>
  )
}
