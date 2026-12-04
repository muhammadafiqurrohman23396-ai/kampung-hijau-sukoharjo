import { useState } from 'react'
import { useNavigate } from 'react-router'
import { Camera, Send, ShieldCheck } from 'lucide-react'
import { useAuth } from '../../AuthProvider'
import { pesanGalat } from '../../AuthProvider'
import { supabase } from '../../../lib/supabase'
import { Field, Input, KATEGORI, Kartu, KotakInfo, TextArea, Tombol, rtLabel } from '../../ui'
import { unggahFoto } from '../../data'
import { Isi, KepalaHalaman } from '../Kerangka'
import { PemilihFoto } from '../komponen'
import { CatatanWargaKu } from './BerandaWarga'

/** Pilihan kategori berbentuk kartu besar (mudah disentuh). */
export function PilihKategori({ nilai, ubah, galat }) {
  return (
    <fieldset>
      <legend className="mb-2 text-sm font-semibold text-abu-900">
        Kategori <span className="text-st-tolak">*</span>
      </legend>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {Object.entries(KATEGORI).map(([k, { label, Ikon, kelas, ket }]) => {
          const pilih = nilai === k
          return (
            <label
              key={k}
              className={`flex cursor-pointer flex-col gap-2 rounded-2xl border p-4 transition-colors ${
                pilih ? 'border-hijau bg-susu-50 ring-1 ring-hijau' : 'border-abu-200 bg-white hover:border-abu-400'
              }`}
            >
              <input type="radio" name="kategori" value={k} checked={pilih} onChange={() => ubah(k)} className="sr-only" />
              <span className={`grid size-11 place-items-center rounded-xl ${kelas}`}>
                <Ikon className="size-5" aria-hidden="true" />
              </span>
              <span className="font-bold text-abu-900">{label}</span>
              <span className="text-sm leading-snug text-abu-500">{ket}</span>
            </label>
          )
        })}
      </div>
      {galat && <p className="mt-1.5 text-sm text-st-tolak" role="alert">{galat}</p>}
    </fieldset>
  )
}

export function periksaPengaduan(d) {
  const g = {}
  if (!d.kategori) g.kategori = 'Pilih salah satu kategori.'
  if (d.judul.trim().length < 5) g.judul = 'Tulis judul singkat, minimal 5 huruf.'
  if (d.lokasi.trim().length < 3) g.lokasi = 'Tulis lokasi masalah, contoh: depan rumah No. 14.'
  if (d.uraian.trim().length < 10) g.uraian = 'Ceritakan masalahnya, minimal 10 huruf.'
  return g
}

/** B2 · DB2 · Buat Pengaduan */
export default function BuatPengaduan() {
  const { profil } = useAuth()
  const nav = useNavigate()
  const [d, setD] = useState({ kategori: '', judul: '', lokasi: '', uraian: '' })
  const [foto, setFoto] = useState([])
  const [galat, setGalat] = useState({})
  const [kirim, setKirim] = useState(false)
  const [galatKirim, setGalatKirim] = useState('')
  const set = (k) => (e) => setD((x) => ({ ...x, [k]: e?.target ? e.target.value : e }))

  const ajukan = async (e) => {
    e.preventDefault()
    const g = periksaPengaduan(d)
    setGalat(g)
    if (Object.keys(g).length) {
      requestAnimationFrame(() => document.querySelector('[aria-invalid="true"], [role="alert"]')?.scrollIntoView({ block: 'center', behavior: 'smooth' }))
      return
    }
    setKirim(true)
    setGalatKirim('')
    try {
      const { data: p, error } = await supabase
        .from('pengaduan')
        .insert({
          pelapor_id: profil.id,
          rt: profil.rt,
          kategori: d.kategori,
          judul: d.judul.trim(),
          lokasi: d.lokasi.trim(),
          uraian: d.uraian.trim(),
        })
        .select('id')
        .single()
      if (error) throw error
      let fotoGagal = false
      try {
        await unggahFoto(foto, p.id, profil.id, 'laporan')
      } catch {
        fotoGagal = true
      }
      nav(`/app/warga/terkirim/${p.id}`, { replace: true, state: { fotoGagal } })
    } catch (err) {
      setGalatKirim(pesanGalat(err))
      setKirim(false)
    }
  }

  return (
    <>
      <KepalaHalaman jejak="Warga · Buat Pengaduan" judul="Buat Pengaduan" kembali="/app/warga" />
      <Isi>
        <form onSubmit={ajukan} noValidate className="grid gap-6 lg:grid-cols-[1fr_340px] lg:items-start">
          <Kartu className="grid gap-6 p-4 sm:p-6">
            <PilihKategori nilai={d.kategori} ubah={set('kategori')} galat={galat.kategori} />
            <div className="grid gap-5 md:grid-cols-2">
              <Field label="Judul singkat" wajib galat={galat.judul} bantuan="Contoh: Sampah belum diangkut 3 hari">
                {({ id, invalid }) => <Input id={id} aria-invalid={invalid} value={d.judul} onChange={set('judul')} maxLength={120} />}
              </Field>
              <Field label="Lokasi" wajib galat={galat.lokasi} bantuan={`Di wilayah ${rtLabel(profil.rt)}, contoh: Gg. Melati II depan No. 14`}>
                {({ id, invalid }) => <Input id={id} aria-invalid={invalid} value={d.lokasi} onChange={set('lokasi')} maxLength={160} />}
              </Field>
            </div>
            <Field label="Uraian" wajib galat={galat.uraian} bantuan={`${d.uraian.length}/1000 huruf. Ceritakan sejak kapan dan dampaknya bagi warga.`}>
              {({ id, invalid }) => (
                <TextArea id={id} aria-invalid={invalid} value={d.uraian} onChange={set('uraian')} maxLength={1000} placeholder="Tumpukan sampah di depan rumah belum diangkut sejak Senin, mulai berbau." />
              )}
            </Field>
            <div>
              <p className="mb-2 text-sm font-semibold text-abu-900">Foto (disarankan)</p>
              <PemilihFoto berkas={foto} ubah={setFoto} />
            </div>
            {galatKirim && <KotakInfo nada="bahaya">{galatKirim}</KotakInfo>}
            <div className="flex flex-col-reverse gap-3 border-t border-abu-200 pt-5 sm:flex-row sm:justify-end">
              <Tombol type="button" varian="garis" besar onClick={() => nav(-1)}>Batal</Tombol>
              <Tombol type="submit" besar memuat={kirim} disabled={kirim}>
                {!kirim && <Send className="size-5" />} {kirim ? 'Mengirim...' : 'Kirim Pengaduan'}
              </Tombol>
            </div>
          </Kartu>

          <aside className="grid gap-4">
            <Kartu className="p-5">
              <h2 className="font-bold text-abu-900">Agar cepat ditangani</h2>
              <ul className="mt-3 grid gap-3 text-[0.95rem] text-abu-700">
                <li className="flex gap-3"><Camera className="mt-0.5 size-5 shrink-0 text-hijau-sedang" aria-hidden="true" />Foto masalahnya dari jarak yang jelas, siang hari bila bisa.</li>
                <li className="flex gap-3"><Send className="mt-0.5 size-5 shrink-0 text-hijau-sedang" aria-hidden="true" />Pengaduan diterima Pengurus RW 05 lalu diteruskan ke pengurus {rtLabel(profil.rt)}.</li>
                <li className="flex gap-3"><ShieldCheck className="mt-0.5 size-5 shrink-0 text-hijau-sedang" aria-hidden="true" />Nama Anda hanya terlihat oleh pengurus RT dan RW.</li>
              </ul>
            </Kartu>
            <CatatanWargaKu />
          </aside>
        </form>
      </Isi>
    </>
  )
}
