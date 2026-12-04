import { useCallback, useEffect, useRef, useState } from 'react'
import { supabase, BUCKET_FOTO } from '../lib/supabase'

/* ---------------- kueri bersama ---------------- */
export const KOLOM_PENGADUAN =
  '*, pelapor:profiles!pengaduan_pelapor_id_fkey(nama, alamat, telepon), foto:foto_pengaduan(id, path, jenis)'

export const namaPelapor = (p) => p?.pelapor?.nama ?? p?.nama_pelapor ?? 'Warga'

/** Ambil data sekali + bisa dimuat ulang. `fn` menerima supabase dan mengembalikan { data, error }. */
export function useMuat(fn, deps = []) {
  const [data, setData] = useState(null)
  const [galat, setGalat] = useState(null)
  const [memuat, setMemuat] = useState(true)
  const fnRef = useRef(fn)
  fnRef.current = fn

  const muat = useCallback(async (diam = false) => {
    if (!diam) setMemuat(true)
    try {
      const { data: d, error } = await fnRef.current(supabase)
      if (error) throw error
      setData(d)
      setGalat(null)
    } catch (e) {
      setGalat(e)
    } finally {
      setMemuat(false)
    }
  }, [])

  useEffect(() => {
    muat()
    // muat ulang diam-diam ketika warga kembali ke tab ini
    const kembali = () => document.visibilityState === 'visible' && muat(true)
    document.addEventListener('visibilitychange', kembali)
    return () => document.removeEventListener('visibilitychange', kembali)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps)

  return { data, galat, memuat, muat }
}

/* ---------------- foto ---------------- */
export const BATAS_FOTO = 3
export const BATAS_UKURAN = 5 * 1024 * 1024
const TIPE_FOTO = ['image/jpeg', 'image/png', 'image/webp']

/** Foto dari kamera HP sering lebih dari 5 MB: perkecil ke sisi terpanjang 1600 px (JPEG). */
export async function kecilkanFoto(file) {
  if (!TIPE_FOTO.includes(file.type)) throw new Error('Gunakan foto JPG atau PNG.')
  if (file.size <= 900 * 1024) return file
  const bmp = await createImageBitmap(file).catch(() => null)
  if (!bmp) {
    if (file.size > BATAS_UKURAN) throw new Error('Ukuran foto lebih dari 5 MB.')
    return file
  }
  const skala = Math.min(1, 1600 / Math.max(bmp.width, bmp.height))
  const kanvas = document.createElement('canvas')
  kanvas.width = Math.round(bmp.width * skala)
  kanvas.height = Math.round(bmp.height * skala)
  kanvas.getContext('2d').drawImage(bmp, 0, 0, kanvas.width, kanvas.height)
  const blob = await new Promise((r) => kanvas.toBlob(r, 'image/jpeg', 0.82))
  if (!blob || blob.size > BATAS_UKURAN) throw new Error('Ukuran foto lebih dari 5 MB.')
  return new File([blob], file.name.replace(/\.\w+$/, '') + '.jpg', { type: 'image/jpeg' })
}

/** Potong tengah menjadi persegi (untuk foto profil), hasil JPEG. */
export async function potongPersegi(file, ukuran = 512) {
  if (!TIPE_FOTO.includes(file.type)) throw new Error('Gunakan foto JPG atau PNG.')
  const bmp = await createImageBitmap(file)
  const sisi = Math.min(bmp.width, bmp.height)
  const kanvas = document.createElement('canvas')
  kanvas.width = kanvas.height = Math.min(ukuran, sisi)
  kanvas.getContext('2d').drawImage(bmp, (bmp.width - sisi) / 2, (bmp.height - sisi) / 2, sisi, sisi, 0, 0, kanvas.width, kanvas.height)
  const blob = await new Promise((r) => kanvas.toBlob(r, 'image/jpeg', 0.86))
  return new File([blob], 'profil.jpg', { type: 'image/jpeg' })
}

/** Unggah foto ke bucket privat lalu catat di tabel foto_pengaduan. */
export async function unggahFoto(files, pengaduanId, userId, jenis = 'laporan') {
  for (const f of files) {
    const ext = f.type === 'image/png' ? 'png' : f.type === 'image/webp' ? 'webp' : 'jpg'
    const path = `${userId}/${pengaduanId}/${jenis}-${crypto.randomUUID()}.${ext}`
    const { error } = await supabase.storage.from(BUCKET_FOTO).upload(path, f, { contentType: f.type })
    if (error) throw error
    const { error: e2 } = await supabase.from('foto_pengaduan').insert({ pengaduan_id: pengaduanId, path, jenis, diunggah_oleh: userId })
    if (e2) throw e2
  }
}

/** Alamat sementara (1 jam) untuk menampilkan foto dari bucket privat. */
export function useUrlFoto(foto) {
  const [url, setUrl] = useState({})
  const kunci = (foto ?? []).map((f) => f.path).join('|')
  useEffect(() => {
    const paths = kunci ? kunci.split('|') : []
    if (!paths.length) return
    let aktif = true
    supabase.storage
      .from(BUCKET_FOTO)
      .createSignedUrls(paths, 3600)
      .then(({ data }) => {
        if (!aktif || !data) return
        setUrl(Object.fromEntries(data.filter((d) => d.signedUrl).map((d) => [d.path, d.signedUrl])))
      })
    return () => {
      aktif = false
    }
  }, [kunci])
  return url
}

/* ---------------- waktu ---------------- */
export const selisihHari = (iso) => Math.floor((Date.now() - new Date(iso).getTime()) / 86400000)

export const lamaTeks = (dariIso, sampaiIso = new Date().toISOString()) => {
  const jam = Math.max(0, (new Date(sampaiIso) - new Date(dariIso)) / 3600000)
  if (jam < 24) return `${Math.max(1, Math.round(jam))} jam`
  return `${Math.round(jam / 24)} hari`
}

export const sapaan = () => {
  const j = new Date().getHours()
  if (j < 11) return 'Selamat pagi'
  if (j < 15) return 'Selamat siang'
  if (j < 18) return 'Selamat sore'
  return 'Selamat malam'
}

/** Pengaduan yang perlu diingatkan: didisposisikan tetapi belum diperbarui RT lebih dari 3 hari. */
export const perluPengingat = (p) => p.status === 'didisposisikan' && selisihHari(p.updated_at) >= 3

/** Status tampilan: "diproses" yang sudah dilaporkan RT ditampilkan sebagai menunggu penutupan. */
export const menungguTutup = (p) => p.status === 'diproses' && Boolean(p.dilaporkan_selesai)
