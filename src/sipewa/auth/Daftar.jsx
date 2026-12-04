import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { ChevronLeft, ShieldCheck, FileText, UserCheck, BadgeCheck, Check } from 'lucide-react'
import TataLetakAuth from './TataLetakAuth'
import { Field, Input, KotakInfo, Pilihan, Tombol } from '../ui'
import { pesanGalat, useAuth } from '../AuthProvider'
import { supabase } from '../../lib/supabase'

const LANGKAH = [
  { Ikon: FileText, judul: 'Isi data sesuai Kartu Keluarga', isi: 'Nama, NIK, alamat, RT, dan nomor telepon.' },
  { Ikon: UserCheck, judul: 'Pengurus RT memverifikasi', isi: 'Data dicocokkan dengan Kartu Keluarga.' },
  { Ikon: BadgeCheck, judul: 'Akun aktif', isi: 'Anda menerima notifikasi dan dapat mulai melapor.' },
]

function PanelKiri() {
  return (
    <>
      <p className="text-sm font-semibold uppercase tracking-[0.12em] text-coklat-muda">Pendaftaran warga</p>
      <h1 className="mt-4 text-[2.4rem] font-bold leading-[1.12] xl:text-[2.8rem]">Sampai akun Anda aktif</h1>
      <ul className="mt-8 grid gap-6">
        {LANGKAH.map(({ Ikon, judul, isi }, i) => (
          <li key={judul} className="flex gap-4">
            <span className={`grid size-10 shrink-0 place-items-center rounded-full ${i === 0 ? 'bg-coklat-muda text-hijau-gelap' : 'bg-white/10 text-white'}`}>
              <Ikon className="size-5" aria-hidden="true" />
            </span>
            <span>
              <span className="block text-lg font-semibold">{judul}</span>
              <span className="mt-0.5 block text-[0.95rem] text-white/80">{isi}</span>
            </span>
          </li>
        ))}
      </ul>
    </>
  )
}

const KOSONG = { nama: '', nik: '', alamat: '', rt: '', telepon: '', username: '', sandi: '', setuju: false }

function periksa(d, ulang) {
  const g = {}
  if (d.nama.trim().length < 3) g.nama = 'Tulis nama lengkap sesuai Kartu Keluarga.'
  if (d.nik.replace(/\D/g, '').length !== 16) g.nik = 'NIK terdiri dari 16 angka.'
  if (d.alamat.trim().length < 5) g.alamat = 'Tulis alamat rumah, contoh: Gg. Melati II No. 21.'
  if (!d.rt) g.rt = 'Pilih RT tempat tinggal.'
  const tel = d.telepon.replace(/\D/g, '')
  if (tel.length < 10 || tel.length > 13) g.telepon = 'Nomor telepon 10 sampai 13 angka.'
  if (!ulang) {
    if (!/^[a-z0-9._]{4,30}$/.test(d.username.trim().toLowerCase()))
      g.username = 'Minimal 4 karakter: huruf kecil, angka, titik, atau garis bawah.'
    if (d.sandi.length < 8) g.sandi = 'Kata sandi minimal 8 karakter.'
  }
  if (!d.setuju) g.setuju = 'Centang persetujuan untuk melanjutkan.'
  return g
}

/** A2 / DA2 · Daftar akun warga (juga dipakai untuk "Daftar Ulang" setelah ditolak). */
export default function Daftar() {
  const { daftar, profil, memuat, muatUlangProfil } = useAuth()
  const nav = useNavigate()
  const ulang = profil?.status === 'ditolak'
  const [d, setD] = useState(KOSONG)
  const [galat, setGalat] = useState({})
  const [galatUmum, setGalatUmum] = useState('')
  const [proses, setProses] = useState(false)

  // sudah punya akun aktif / menunggu → ke halaman status
  useEffect(() => {
    if (memuat || !profil) return
    if (profil.status === 'ditolak') {
      setD((v) => ({ ...v, nama: profil.nama ?? '', nik: profil.nik ?? '', alamat: profil.alamat ?? '', rt: profil.rt ?? '', telepon: profil.telepon ?? '' }))
    } else nav('/akun', { replace: true })
  }, [memuat, profil, nav])

  const ubah = (k) => (e) => setD((v) => ({ ...v, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value }))

  const kirim = async (e) => {
    e.preventDefault()
    setGalatUmum('')
    const g = periksa(d, ulang)
    setGalat(g)
    if (Object.keys(g).length) {
      document.querySelector('[aria-invalid="true"]')?.focus()
      return
    }
    setProses(true)
    try {
      if (ulang) {
        const { error } = await supabase.rpc('ajukan_ulang', {
          p_nama: d.nama.trim(),
          p_nik: d.nik.replace(/\D/g, ''),
          p_alamat: d.alamat.trim(),
          p_rt: Number(d.rt),
          p_telepon: d.telepon.trim(),
        })
        if (error) throw error
        await muatUlangProfil()
      } else {
        const { data: tersedia, error: e1 } = await supabase.rpc('username_tersedia', { nama_pengguna: d.username.trim() })
        if (e1) throw e1
        if (!tersedia) {
          setGalat({ username: 'Nama pengguna sudah dipakai. Coba nama lain.' })
          setProses(false)
          return
        }
        await daftar(d)
      }
      nav('/akun', { replace: true })
    } catch (err) {
      setGalatUmum(pesanGalat(err))
    } finally {
      setProses(false)
    }
  }

  const kolom = (k, label, props = {}) => (
    <Field label={label} galat={galat[k]}>
      {({ id, invalid }) => <Input id={id} aria-invalid={invalid} value={d[k]} onChange={ubah(k)} {...props} />}
    </Field>
  )

  return (
    <TataLetakAuth kiri={<PanelKiri />} kepalaHp={false} lebarKiri="lg:w-[36%]" lebarIsi="max-w-[440px] lg:max-w-[640px]">
      <div className="lg:rounded-[28px] lg:border lg:border-abu-200 lg:bg-white lg:p-9">
        <div className="flex items-center gap-3">
          <Link
            to="/masuk"
            className="grid size-11 place-items-center rounded-xl border border-abu-200 bg-white text-abu-900 lg:hidden"
            aria-label="Kembali ke halaman masuk"
          >
            <ChevronLeft className="size-5" />
          </Link>
          <h2 className="text-[1.4rem] font-bold lg:text-[2rem]">{ulang ? 'Perbaiki Data Pendaftaran' : 'Daftar Akun Warga'}</h2>
        </div>

        <KotakInfo nada="abu" Ikon={ShieldCheck} className="mt-5">
          {ulang
            ? `Alasan ditolak: ${profil?.alasan_tolak ?? '-'} Perbaiki data lalu kirim ulang.`
            : 'Akun aktif setelah pengurus RT mencocokkan data Anda dengan Kartu Keluarga.'}
        </KotakInfo>

        <form onSubmit={kirim} noValidate className="mt-6">
          <p className="text-[0.78rem] font-semibold uppercase tracking-[0.1em] text-abu-500">Data sesuai Kartu Keluarga</p>
          <div className="mt-3 grid gap-4 lg:grid-cols-2">
            {kolom('nama', 'Nama lengkap', { autoComplete: 'name', placeholder: 'Siti Rahmawati' })}
            {kolom('nik', 'NIK', { inputMode: 'numeric', maxLength: 19, placeholder: '16 angka sesuai KK' })}
            {kolom('alamat', 'Alamat', { autoComplete: 'street-address', placeholder: 'Gg. Melati II No. 21' })}
            <Field label="RT tempat tinggal" galat={galat.rt}>
              {({ id, invalid }) => (
                <Pilihan id={id} aria-invalid={invalid} value={d.rt} onChange={ubah('rt')}>
                  <option value="">Pilih RT</option>
                  {Array.from({ length: 8 }, (_, i) => (
                    <option key={i} value={i + 1}>
                      RT {String(i + 1).padStart(2, '0')}
                    </option>
                  ))}
                </Pilihan>
              )}
            </Field>
            {kolom('telepon', 'Nomor telepon', { type: 'tel', inputMode: 'tel', autoComplete: 'tel', placeholder: '0812 3456 7788' })}
          </div>

          {!ulang && (
            <>
              <p className="mt-7 text-[0.78rem] font-semibold uppercase tracking-[0.1em] text-abu-500">Data akun</p>
              <div className="mt-3 grid gap-4 lg:grid-cols-2">
                {kolom('username', 'Nama pengguna', { autoComplete: 'username', autoCapitalize: 'none', spellCheck: false, placeholder: 'siti.rahmawati' })}
                {kolom('sandi', 'Kata sandi', { type: 'password', autoComplete: 'new-password', placeholder: 'Minimal 8 karakter' })}
              </div>
            </>
          )}

          <label className="mt-6 flex cursor-pointer gap-3 text-[0.95rem] leading-relaxed text-abu-700">
            <span className="relative mt-0.5 grid size-6 shrink-0 place-items-center">
              <input type="checkbox" checked={d.setuju} onChange={ubah('setuju')} className="peer absolute inset-0 cursor-pointer opacity-0" aria-invalid={Boolean(galat.setuju)} />
              <span className="size-6 rounded-md border-2 border-abu-300 bg-white transition-colors peer-checked:border-hijau peer-checked:bg-hijau peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-hijau" />
              <Check className="pointer-events-none absolute size-4 text-white opacity-0 peer-checked:opacity-100" aria-hidden="true" />
            </span>
            Saya setuju data pribadi digunakan untuk keperluan pengaduan sesuai UU No. 27 Tahun 2022 tentang Pelindungan Data Pribadi.
          </label>
          {galat.setuju && <p className="mt-1.5 text-sm text-st-tolak">{galat.setuju}</p>}

          {galatUmum && (
            <KotakInfo nada="bahaya" className="mt-5">
              <span role="alert">{galatUmum}</span>
            </KotakInfo>
          )}

          <div className="mt-7 flex flex-col-reverse gap-4 lg:flex-row lg:items-center lg:justify-between">
            <Link to="/masuk" className="text-center text-[0.95rem] font-semibold text-hijau hover:underline">
              Sudah punya akun? Masuk
            </Link>
            <Tombol type="submit" besar memuat={proses} disabled={proses} className="w-full lg:w-auto">
              {ulang ? 'Kirim Ulang Pendaftaran' : 'Kirim Pendaftaran'}
            </Tombol>
          </div>
        </form>
      </div>
    </TataLetakAuth>
  )
}
