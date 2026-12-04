import { useEffect } from 'react'
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router'
import Home from './pages/Home'
import Kabar from './pages/Kabar'
import ArtikelKabar from './pages/ArtikelKabar'
import Tentang from './pages/Tentang'
import Pengurus from './pages/Pengurus'
import Hubungi from './pages/Hubungi'
import HeaderUtama from './components/HeaderUtama'
import FooterUtama from './components/FooterUtama'
import { startLenis, stopLenis, lockScroll, getLenis } from './lib/lenis'
import { lompatLangsung } from './lib/lompat'
import { supabaseSiap } from './lib/supabase'
import { AuthProvider } from './sipewa/AuthProvider'
import Lindungi, { KeBeranda } from './sipewa/Lindungi'
import BelumTersambung from './sipewa/BelumTersambung'
import Masuk from './sipewa/auth/Masuk'
import Daftar from './sipewa/auth/Daftar'
import StatusAkun from './sipewa/auth/StatusAkun'
import Kerangka from './sipewa/app/Kerangka'
import BerandaWarga from './sipewa/app/warga/BerandaWarga'
import PengaduanSaya from './sipewa/app/warga/PengaduanSaya'
import BuatPengaduan from './sipewa/app/warga/BuatPengaduan'
import Terkirim from './sipewa/app/warga/Terkirim'
import DetailWarga from './sipewa/app/warga/DetailWarga'
import PengaduanWilayah from './sipewa/app/rt/PengaduanWilayah'
import TindakLanjut from './sipewa/app/rt/TindakLanjut'
import Verifikasi from './sipewa/app/rt/Verifikasi'
import InputLisan from './sipewa/app/rt/InputLisan'
import Dasbor from './sipewa/app/rw/Dasbor'
import PengaduanMasuk from './sipewa/app/rw/PengaduanMasuk'
import TinjauPengaduan from './sipewa/app/rw/TinjauPengaduan'
import Rekap from './sipewa/app/rw/Rekap'
import DataWarga from './sipewa/app/rw/DataWarga'
import Notifikasi from './sipewa/app/Notifikasi'
import Profil from './sipewa/app/Profil'
function GulirKeAtas() {
  const { pathname, hash } = useLocation()
  useEffect(() => {
    // catatan: lompat di halaman yang sama (mis. tombol Darurat saat sudah di beranda)
    // ditangani langsung oleh tombolnya lewat lompatHalus(), bukan di sini.
    lockScroll(false)
    window.scrollTo(0, 0)
    getLenis()?.scrollTo(0, { immediate: true, force: true })
    if (!hash) return

    // dari halaman lain ke bagian tertentu (mis. /#kontak): isi halaman disembunyikan dulu
    // sampai bagian yang di-pin GSAP selesai dihitung, supaya tidak terlihat meloncat-loncat.
    const html = document.documentElement
    html.classList.add('menuju-bagian')
    const t1 = setTimeout(() => lompatLangsung(hash, { refresh: true }), 300)
    const t2 = setTimeout(() => {
      lompatLangsung(hash, { refresh: true })
      html.classList.remove('menuju-bagian')
    }, 900)
    return () => {
      clearTimeout(t1)
      clearTimeout(t2)
      html.classList.remove('menuju-bagian')
    }
  }, [pathname, hash])
  return null
}

// halaman aplikasi SIPEWA punya tampilan sendiri (tanpa header & footer website kampung)
const ruteAplikasi = (path) => /^\/(masuk|daftar|akun|app)(\/|$)/.test(path)

function BingkaiWebsite({ children }) {
  const { pathname } = useLocation()
  const aplikasi = ruteAplikasi(pathname)
  return (
    <>
      {!aplikasi && <HeaderUtama />}
      {children}
      {!aplikasi && <FooterUtama />}
    </>
  )
}

// rute SIPEWA tampil pesan "belum tersambung" bila kunci Supabase belum diisi
const sipewa = (el) => (supabaseSiap ? el : <BelumTersambung />)

export default function App() {
  useEffect(() => {
    startLenis()
    return () => stopLenis()
  }, [])

  return (
    <BrowserRouter>
      <AuthProvider>
      <GulirKeAtas />
      <BingkaiWebsite>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/kabar" element={<Kabar />} />
        <Route path="/kabar/:slug" element={<ArtikelKabar />} />
        <Route path="/tentang" element={<Tentang />} />
        <Route path="/pengurus" element={<Pengurus />} />
        <Route path="/hubungi" element={<Hubungi />} />
        <Route path="/umkm" element={<Navigate to="/kabar?filter=umkm" replace />} />

        {/* SIPEWA */}
        <Route path="/masuk" element={sipewa(<Masuk />)} />
        <Route path="/daftar" element={sipewa(<Daftar />)} />
        <Route path="/akun" element={sipewa(<StatusAkun />)} />
        <Route path="/app" element={sipewa(<Lindungi><KeBeranda /></Lindungi>)} />
        <Route path="/app/warga" element={sipewa(<Lindungi peran={['warga']}><Kerangka /></Lindungi>)}>
          <Route index element={<BerandaWarga />} />
          <Route path="pengaduan" element={<PengaduanSaya />} />
          <Route path="pengaduan/:id" element={<DetailWarga />} />
          <Route path="buat" element={<BuatPengaduan />} />
          <Route path="terkirim/:id" element={<Terkirim />} />
          <Route path="notifikasi" element={<Notifikasi />} />
          <Route path="profil" element={<Profil />} />
        </Route>
        <Route path="/app/rt" element={sipewa(<Lindungi peran={['rt']}><Kerangka /></Lindungi>)}>
          <Route index element={<PengaduanWilayah />} />
          <Route path="pengaduan/:id" element={<TindakLanjut />} />
          <Route path="verifikasi" element={<Verifikasi />} />
          <Route path="lisan" element={<InputLisan />} />
          <Route path="notifikasi" element={<Notifikasi />} />
          <Route path="profil" element={<Profil />} />
        </Route>
        <Route path="/app/rw" element={sipewa(<Lindungi peran={['rw']}><Kerangka /></Lindungi>)}>
          <Route index element={<Dasbor />} />
          <Route path="pengaduan" element={<PengaduanMasuk />} />
          <Route path="pengaduan/:id" element={<TinjauPengaduan />} />
          <Route path="rekap" element={<Rekap />} />
          <Route path="data" element={<DataWarga />} />
          <Route path="notifikasi" element={<Notifikasi />} />
          <Route path="profil" element={<Profil />} />
        </Route>
        <Route path="/app/*" element={<Navigate to="/app" replace />} />
      </Routes>
      </BingkaiWebsite>
      </AuthProvider>
    </BrowserRouter>
  )
}
