import { useCallback, useEffect, useState } from 'react'
import Loader from '../components/landing/Loader'
import Hero from '../components/landing/Hero'
import NilaiKampung from '../components/landing/NilaiKampung'
import SambutanRW from '../components/landing/SambutanRW'
import SejarahKampung from '../components/landing/SejarahKampung'
import AngkaKampung from '../components/landing/AngkaKampung'
import PetaRW from '../components/landing/PetaRW'
import KabarKampung from '../components/landing/KabarKampung'
import LaporanJadiPerubahan from '../components/landing/LaporanJadiPerubahan'
import KontakDarurat from '../components/landing/KontakDarurat'
import { lockScroll } from '../lib/lenis'

/** Janji (promise) yang bisa diselesaikan dari luar: Hero → "video siap" → Loader. */
function buatSinyal() {
  let selesai
  const janji = new Promise((r) => (selesai = r))
  return { janji, selesai }
}

// Loader tampil setiap kali web dibuka atau di-refresh (nilai ini kembali false saat halaman dimuat ulang),
// tetapi tidak tampil lagi saat kembali ke beranda dari halaman lain di dalam web.
let loaderSudahTampil = false

export default function Home() {
  const [videoSiap] = useState(buatSinyal)
  const [sudahLoader] = useState(() => loaderSudahTampil)
  const [loaderAktif, setLoaderAktif] = useState(!sudahLoader)
  const [heroMulai, setHeroMulai] = useState(sudahLoader)
  // posisi & ukuran gapura loader saat kamera selesai menembusnya (gapura hero melanjutkan dari sini)
  const [asalGapura, setAsalGapura] = useState(null)

  useEffect(() => {
    lockScroll(loaderAktif)
  }, [loaderAktif])

  const onReveal = useCallback((asal) => {
    setAsalGapura(asal ?? null)
    setHeroMulai(true)
  }, [])
  const onDone = useCallback(() => {
    setLoaderAktif(false)
    loaderSudahTampil = true
  }, [])

  return (
    <>
      {loaderAktif && <Loader waitFor={videoSiap.janji} onReveal={onReveal} onDone={onDone} />}
      <main>
        <Hero onReady={videoSiap.selesai} mulai={heroMulai} asalGapura={asalGapura} />
        <NilaiKampung />
        <SambutanRW />
        <SejarahKampung />
        <AngkaKampung />
        <PetaRW />
        <KabarKampung />
        <LaporanJadiPerubahan />
        <KontakDarurat />
      </main>
    </>
  )
}
