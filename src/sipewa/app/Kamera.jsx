import { useCallback, useEffect, useRef, useState } from 'react'
import { Camera, ImageIcon, RefreshCw, RotateCcw, Check, VideoOff } from 'lucide-react'
import { KotakInfo, Tombol } from '../ui'
import { Modal } from './komponen'

/*
  Ambil foto langsung atau pilih dari galeri/file.
  HP: tombol "Ambil foto" membuka kamera bawaan HP (input capture).
  Laptop: tombol "Ambil foto" membuka jendela kamera (webcam) di dalam halaman.
*/

const layarSentuh = () => typeof window !== 'undefined' && window.matchMedia('(pointer: coarse)').matches

/** Jendela kamera untuk laptop/komputer. */
export function ModalKamera({ buka, tutup, hasil, hadapAwal = 'environment', keGaleri }) {
  const video = useRef(null)
  const aliran = useRef(null)
  const [hadap, setHadap] = useState(hadapAwal)
  const [jepretan, setJepretan] = useState(null)
  const [galat, setGalat] = useState('')
  const [siap, setSiap] = useState(false)
  const [banyakKamera, setBanyakKamera] = useState(false)

  const henti = () => {
    aliran.current?.getTracks().forEach((t) => t.stop())
    aliran.current = null
  }

  useEffect(() => {
    if (!buka || jepretan) return
    let batal = false
    setSiap(false)
    setGalat('')
    if (!navigator.mediaDevices?.getUserMedia) {
      setGalat('Peramban ini tidak mendukung kamera. Gunakan tombol "Dari galeri" untuk memilih foto.')
      return
    }
    navigator.mediaDevices
      .getUserMedia({ video: { facingMode: hadap, width: { ideal: 1920 }, height: { ideal: 1080 } }, audio: false })
      .then(async (s) => {
        if (batal) return s.getTracks().forEach((t) => t.stop())
        aliran.current = s
        if (video.current) {
          video.current.srcObject = s
          await video.current.play().catch(() => {})
        }
        setSiap(true)
        const perangkat = await navigator.mediaDevices.enumerateDevices().catch(() => [])
        setBanyakKamera(perangkat.filter((d) => d.kind === 'videoinput').length > 1)
      })
      .catch((e) => {
        setGalat(
          e?.name === 'NotAllowedError'
            ? 'Izin kamera ditolak. Izinkan kamera di pengaturan peramban (ikon gembok di sebelah alamat), lalu coba lagi.'
            : 'Kamera tidak ditemukan atau sedang dipakai aplikasi lain. Gunakan tombol "Dari galeri".'
        )
      })
    return () => {
      batal = true
      henti()
    }
  }, [buka, hadap, jepretan])

  // bersihkan saat jendela ditutup
  useEffect(() => {
    if (!buka) {
      henti()
      setJepretan((j) => {
        if (j) URL.revokeObjectURL(j.url)
        return null
      })
    }
  }, [buka])

  const jepret = () => {
    const v = video.current
    if (!v?.videoWidth) return
    const k = document.createElement('canvas')
    k.width = v.videoWidth
    k.height = v.videoHeight
    const ctx = k.getContext('2d')
    // kamera depan ditampilkan seperti cermin; hasilnya ikut dicerminkan agar sama dengan pratinjau
    if (hadap === 'user') {
      ctx.translate(k.width, 0)
      ctx.scale(-1, 1)
    }
    ctx.drawImage(v, 0, 0)
    k.toBlob(
      (blob) => {
        if (!blob) return
        henti()
        setJepretan({ blob, url: URL.createObjectURL(blob) })
      },
      'image/jpeg',
      0.9
    )
  }

  const pakai = () => {
    hasil(new File([jepretan.blob], `kamera-${Date.now()}.jpg`, { type: 'image/jpeg' }))
    tutup()
  }

  return (
    <Modal buka={buka} tutup={tutup} judul="Ambil foto" lebar="max-w-2xl">
      {galat ? (
        <KotakInfo nada="coklat" Ikon={VideoOff}>{galat}</KotakInfo>
      ) : (
        <div className="relative overflow-hidden rounded-2xl bg-hijau-malam">
          {jepretan ? (
            <img src={jepretan.url} alt="Hasil jepretan" className="aspect-[4/3] w-full object-contain" />
          ) : (
            <video
              ref={video}
              playsInline
              muted
              className={`aspect-[4/3] w-full object-contain ${hadap === 'user' ? '-scale-x-100' : ''}`}
            />
          )}
          {!jepretan && !siap && <p className="absolute inset-0 grid place-items-center text-white/80">Menyalakan kamera...</p>}
        </div>
      )}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        {jepretan ? (
          <>
            <Tombol varian="garis" besar onClick={() => setJepretan(null)}>
              <RotateCcw className="size-5" /> Ulangi
            </Tombol>
            <Tombol besar onClick={pakai}>
              <Check className="size-5" /> Pakai Foto Ini
            </Tombol>
          </>
        ) : (
          <>
            {banyakKamera ? (
              <Tombol varian="garis" besar onClick={() => setHadap((h) => (h === 'user' ? 'environment' : 'user'))}>
                <RefreshCw className="size-5" /> Ganti kamera
              </Tombol>
            ) : (
              <Tombol varian="garis" besar onClick={tutup}>Batal</Tombol>
            )}
            {galat && keGaleri ? (
              <Tombol besar onClick={() => { tutup(); keGaleri() }}>
                <ImageIcon className="size-5" /> Pilih dari galeri
              </Tombol>
            ) : (
              <Tombol besar onClick={jepret} disabled={!siap || Boolean(galat)}>
                <Camera className="size-5" /> Jepret
              </Tombol>
            )}
          </>
        )}
      </div>
    </Modal>
  )
}

/**
  Sumber foto: kamera atau galeri. Mengembalikan fungsi pembuka dan elemen tersembunyi yang harus dirender.
  onFiles menerima array File.
*/
export function useSumberFoto({ onFiles, multiple = false, hadap = 'environment' }) {
  const inputKamera = useRef(null)
  const inputGaleri = useRef(null)
  const [webcam, setWebcam] = useState(false)
  const kirim = useCallback((files) => files.length && onFiles(files), [onFiles])

  const bukaKamera = () => (layarSentuh() ? inputKamera.current?.click() : setWebcam(true))
  const bukaGaleri = () => inputGaleri.current?.click()
  const ambil = (e) => {
    const f = [...e.target.files]
    e.target.value = ''
    kirim(f)
  }

  const elemen = (
    <>
      <input ref={inputKamera} type="file" accept="image/*" capture={hadap} className="sr-only" tabIndex={-1} aria-hidden="true" onChange={ambil} />
      <input ref={inputGaleri} type="file" accept="image/jpeg,image/png,image/webp" multiple={multiple} className="sr-only" tabIndex={-1} aria-hidden="true" onChange={ambil} />
      <ModalKamera buka={webcam} tutup={() => setWebcam(false)} hasil={(f) => kirim([f])} hadapAwal={hadap} keGaleri={bukaGaleri} />
    </>
  )
  return { bukaKamera, bukaGaleri, elemen }
}

/** Dua ubin besar: "Ambil foto" dan "Dari galeri" (dipakai di formulir pengaduan). */
export function UbinSumberFoto({ bukaKamera, bukaGaleri, memuat }) {
  const ubin =
    'grid size-24 place-items-center rounded-2xl border-2 border-dashed border-abu-300 bg-white text-center text-hijau transition-colors hover:border-hijau hover:bg-susu-50 disabled:opacity-60 sm:size-28'
  return (
    <>
      <button type="button" onClick={bukaKamera} className={ubin} disabled={memuat}>
        <span>
          <Camera className="mx-auto size-6" aria-hidden="true" />
          <span className="mt-1 block text-sm font-semibold">Ambil foto</span>
        </span>
      </button>
      <button type="button" onClick={bukaGaleri} className={ubin} disabled={memuat}>
        <span>
          <ImageIcon className="mx-auto size-6" aria-hidden="true" />
          <span className="mt-1 block text-sm font-semibold">Dari galeri</span>
        </span>
      </button>
    </>
  )
}
