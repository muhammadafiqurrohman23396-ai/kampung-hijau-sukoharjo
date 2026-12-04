import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { Eye, EyeOff, Info } from 'lucide-react'
import TataLetakAuth from './TataLetakAuth'
import CeritaLapor from './CeritaLapor'
import { Field, Input, KotakInfo, Tombol } from '../ui'
import { berandaPeran, pesanGalat, useAuth } from '../AuthProvider'


/** A1 / DA1 · Masuk */
export default function Masuk() {
  const { masuk, profil, memuat } = useAuth()
  const nav = useNavigate()
  const [username, setUsername] = useState('')
  const [sandi, setSandi] = useState('')
  const [lihat, setLihat] = useState(false)
  const [galat, setGalat] = useState('')
  const [proses, setProses] = useState(false)
  const [lupa, setLupa] = useState(false)

  // sudah masuk → langsung ke beranda perannya
  useEffect(() => {
    if (!memuat && profil) nav(berandaPeran(profil), { replace: true })
  }, [memuat, profil, nav])

  const kirim = async (e) => {
    e.preventDefault()
    setGalat('')
    if (!username.trim() || !sandi) {
      setGalat('Isi nama pengguna dan kata sandi.')
      return
    }
    setProses(true)
    try {
      const p = await masuk(username, sandi)
      nav(berandaPeran(p), { replace: true })
    } catch (err) {
      setGalat(pesanGalat(err))
    } finally {
      setProses(false)
    }
  }

  return (
    <TataLetakAuth kiriPenuh={<CeritaLapor />}>
      <h2 className="text-[1.75rem] font-bold leading-tight lg:text-[2rem]">Masuk ke akun Anda</h2>
      <p className="mt-2 text-[0.95rem] leading-relaxed text-abu-500">
        Gunakan nama pengguna dan kata sandi yang sudah diaktifkan pengurus RT.
      </p>

      <form onSubmit={kirim} className="mt-6 grid gap-4" noValidate>
        <Field label="Nama pengguna">
          {({ id }) => (
            <Input
              id={id}
              autoComplete="username"
              autoCapitalize="none"
              spellCheck={false}
              placeholder="contoh: budi.santoso"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
            />
          )}
        </Field>
        <Field label="Kata sandi">
          {({ id }) => (
            <div className="relative">
              <Input
                id={id}
                type={lihat ? 'text' : 'password'}
                autoComplete="current-password"
                className="pr-12"
                value={sandi}
                onChange={(e) => setSandi(e.target.value)}
              />
              <button
                type="button"
                onClick={() => setLihat((v) => !v)}
                className="absolute right-1.5 top-1/2 grid size-10 -translate-y-1/2 place-items-center rounded-lg text-abu-500 hover:text-hijau"
                aria-label={lihat ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'}
              >
                {lihat ? <EyeOff className="size-5" /> : <Eye className="size-5" />}
              </button>
            </div>
          )}
        </Field>

        <div className="-mt-1 text-right">
          <button type="button" onClick={() => setLupa((v) => !v)} className="text-sm font-semibold text-hijau hover:underline">
            Lupa kata sandi?
          </button>
        </div>
        {lupa && (
          <KotakInfo nada="susu">
            Hubungi pengurus RT Anda. Pengurus akan memeriksa data Anda lalu membantu mengatur ulang kata sandi.
          </KotakInfo>
        )}

        {galat && (
          <KotakInfo nada="bahaya">
            <span role="alert">{galat}</span>
          </KotakInfo>
        )}

        <Tombol type="submit" besar penuh memuat={proses} disabled={proses}>
          Masuk
        </Tombol>
      </form>

      <div className="my-5 flex items-center gap-3 text-sm text-abu-500">
        <span className="h-px flex-1 bg-abu-200" />
        Belum punya akun?
        <span className="h-px flex-1 bg-abu-200" />
      </div>
      <Tombol as={Link} to="/daftar" varian="garis" besar penuh>
        Daftar sebagai Warga
      </Tombol>

      <KotakInfo nada="coklat" Ikon={Info} className="mt-6">
        Tidak memakai telepon genggam? Sampaikan pengaduan secara lisan kepada pengurus RT. Pengurus akan mencatatnya di sistem.
      </KotakInfo>

      <p className="mt-8 text-center text-sm text-abu-500">
        <Link to="/" className="font-semibold text-hijau hover:underline">
          Kembali ke website Kampung Hijau
        </Link>
      </p>
    </TataLetakAuth>
  )
}
