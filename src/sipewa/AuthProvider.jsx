import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { supabase, supabaseSiap, emailDariUsername } from '../lib/supabase'

/*
  Status masuk SIPEWA: sesi Supabase + profil (peran warga/rt/rw, status akun).
*/
const AuthKonteks = createContext(null)

export function AuthProvider({ children }) {
  const [sesi, setSesi] = useState(null)
  const [profil, setProfil] = useState(null)
  const [memuat, setMemuat] = useState(supabaseSiap)

  const muatProfil = useCallback(async (userId) => {
    if (!userId) {
      setProfil(null)
      return null
    }
    const { data, error } = await supabase.from('profiles').select('*').eq('id', userId).maybeSingle()
    // sesi tidak sah (token kedaluwarsa/rusak) atau profil tidak ada: keluarkan supaya tidak macet di layar memuat
    if (error?.code === 'PGRST301' || error?.message?.toLowerCase().includes('jwt') || (!error && !data)) {
      await supabase.auth.signOut().catch(() => {})
      setSesi(null)
      setProfil(null)
      return null
    }
    setProfil(data ?? null)
    return data
  }, [])

  useEffect(() => {
    if (!supabaseSiap) return
    let aktif = true
    supabase.auth.getSession().then(async ({ data }) => {
      if (!aktif) return
      setSesi(data.session)
      await muatProfil(data.session?.user.id)
      if (aktif) setMemuat(false)
    })
    const { data: sub } = supabase.auth.onAuthStateChange((_e, s) => {
      setSesi(s)
      // jangan memanggil supabase langsung di dalam callback ini (bisa macet); tunda sebentar
      setTimeout(() => muatProfil(s?.user.id), 0)
    })
    return () => {
      aktif = false
      sub.subscription.unsubscribe()
    }
  }, [muatProfil])

  const masuk = useCallback(async (username, sandi) => {
    const { data, error } = await supabase.auth.signInWithPassword({ email: emailDariUsername(username), password: sandi })
    if (error) throw error
    return muatProfil(data.user.id)
  }, [muatProfil])

  const daftar = useCallback(async (isian) => {
    const { data, error } = await supabase.auth.signUp({
      email: emailDariUsername(isian.username),
      password: isian.sandi,
      options: {
        data: {
          username: isian.username.trim().toLowerCase(),
          nama: isian.nama.trim(),
          nik: isian.nik.replace(/\D/g, ''),
          alamat: isian.alamat.trim(),
          rt: String(isian.rt),
          telepon: isian.telepon.trim(),
        },
      },
    })
    if (error) throw error
    return muatProfil(data.user?.id)
  }, [muatProfil])

  const keluar = useCallback(async () => {
    await supabase.auth.signOut()
    setProfil(null)
  }, [])

  const nilai = useMemo(
    () => ({ sesi, profil, memuat, masuk, daftar, keluar, muatUlangProfil: () => muatProfil(sesi?.user.id) }),
    [sesi, profil, memuat, masuk, daftar, keluar, muatProfil]
  )
  return <AuthKonteks.Provider value={nilai}>{children}</AuthKonteks.Provider>
}

export const useAuth = () => useContext(AuthKonteks)

/** Halaman beranda aplikasi sesuai peran. */
export const berandaPeran = (profil) => {
  if (!profil) return '/masuk'
  if (profil.status !== 'aktif') return '/akun'
  return { warga: '/app/warga', rt: '/app/rt', rw: '/app/rw' }[profil.peran] ?? '/masuk'
}

/** Terjemahkan pesan galat Supabase ke bahasa warga. */
export const pesanGalat = (e) => {
  const m = String(e?.message ?? e ?? '').toLowerCase()
  if (m.includes('invalid login')) return 'Nama pengguna atau kata sandi salah.'
  if (m.includes('already registered') || m.includes('already exists')) return 'Nama pengguna sudah dipakai. Coba nama lain.'
  if (m.includes('password') && m.includes('6')) return 'Kata sandi minimal 6 karakter.'
  if (m.includes('failed to fetch') || m.includes('network')) return 'Tidak dapat terhubung. Periksa koneksi internet lalu coba lagi.'
  if (m.includes('rate limit')) return 'Terlalu banyak percobaan. Tunggu sebentar lalu coba lagi.'
  return 'Terjadi kesalahan. Coba lagi beberapa saat lagi.'
}
