import { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { Check, MessageSquareText, Save } from 'lucide-react'
import { useAuth, pesanGalat } from '../../AuthProvider'
import { supabase } from '../../../lib/supabase'
import { Avatar, Field, Input, Kartu, KotakInfo, Pilihan, TextArea, Tombol, rtLabel } from '../../ui'
import { unggahFoto, useMuat } from '../../data'
import { Isi, KepalaHalaman } from '../Kerangka'
import { Baris, Modal, PemilihFoto } from '../komponen'
import { PilihKategori, periksaPengaduan } from '../warga/BuatPengaduan'
import { TombolSalin } from '../warga/Terkirim'

const TANPA_AKUN = 'tanpa-akun'

/** C4 · DC4 · Input pengaduan lisan (warga tanpa HP / tanpa akun) */
export default function InputLisan() {
  const { profil } = useAuth()
  const nav = useNavigate()
  const { data: warga } = useMuat(
    (db) => db.from('profiles').select('id, nama, alamat').eq('peran', 'warga').eq('status', 'aktif').eq('rt', profil.rt).order('nama'),
    [profil.rt]
  )
  const { data: jumlahLama } = useMuat(
    (db) => db.from('pengaduan').select('pelapor_id, nama_pelapor').eq('rt', profil.rt),
    [profil.rt]
  )
  const [pelapor, setPelapor] = useState('')
  const [namaManual, setNamaManual] = useState('')
  const [alamatManual, setAlamatManual] = useState('')
  const [d, setD] = useState({ kategori: '', judul: '', lokasi: '', uraian: '' })
  const [foto, setFoto] = useState([])
  const [galat, setGalat] = useState({})
  const [kirim, setKirim] = useState(false)
  const [galatKirim, setGalatKirim] = useState('')
  const [hasil, setHasil] = useState(null)
  const set = (k) => (e) => setD((x) => ({ ...x, [k]: e?.target ? e.target.value : e }))

  const dipilih = (warga ?? []).find((w) => w.id === pelapor)
  const namaPelapor = pelapor === TANPA_AKUN ? namaManual.trim() : dipilih?.nama
  const alamatPelapor = pelapor === TANPA_AKUN ? alamatManual.trim() : dipilih?.alamat
  const sebelumnya = (jumlahLama ?? []).filter((x) => (dipilih ? x.pelapor_id === dipilih.id : x.nama_pelapor && x.nama_pelapor === namaPelapor)).length

  const simpan = async (e) => {
    e.preventDefault()
    const g = periksaPengaduan(d)
    if (!pelapor) g.pelapor = 'Pilih warga yang menyampaikan pengaduan.'
    if (pelapor === TANPA_AKUN && namaManual.trim().length < 3) g.namaManual = 'Tulis nama pelapor.'
    setGalat(g)
    if (Object.keys(g).length) return
    setKirim(true)
    setGalatKirim('')
    try {
      const { data: p, error } = await supabase
        .from('pengaduan')
        .insert({
          pelapor_id: dipilih?.id ?? null,
          nama_pelapor: alamatPelapor ? `${namaPelapor} · ${alamatPelapor}` : namaPelapor,
          lisan: true,
          dicatat_oleh: profil.id,
          rt: profil.rt,
          kategori: d.kategori,
          judul: d.judul.trim(),
          lokasi: d.lokasi.trim(),
          uraian: d.uraian.trim(),
        })
        .select('id, nomor_tiket')
        .single()
      if (error) throw error
      if (foto.length) await unggahFoto(foto, p.id, profil.id, 'laporan').catch(() => {})
      setHasil(p)
    } catch (err) {
      setGalatKirim(pesanGalat(err))
    } finally {
      setKirim(false)
    }
  }

  return (
    <>
      <KepalaHalaman jejak={`Pengurus ${rtLabel(profil.rt)} · Input Pengaduan Lisan`} judul="Input Pengaduan Lisan" kembali="/app/rt" />
      <Isi>
        <form onSubmit={simpan} noValidate className="grid gap-5 lg:grid-cols-[1fr_340px] lg:items-start">
          <Kartu className="grid gap-6 p-4 sm:p-6">
            <div className="grid gap-5 md:grid-cols-2">
              <Field label={`Pelapor (data warga ${rtLabel(profil.rt)})`} wajib galat={galat.pelapor}>
                {({ id, invalid }) => (
                  <Pilihan id={id} aria-invalid={invalid} value={pelapor} onChange={(e) => setPelapor(e.target.value)}>
                    <option value="">Pilih warga</option>
                    {(warga ?? []).map((w) => (
                      <option key={w.id} value={w.id}>{w.nama} · {w.alamat}</option>
                    ))}
                    <option value={TANPA_AKUN}>Warga tanpa akun (tulis nama)</option>
                  </Pilihan>
                )}
              </Field>
              <div>
                <p className="mb-1.5 text-sm font-semibold text-abu-900">Kanal pengaduan</p>
                <p className="flex min-h-[50px] items-center gap-2 rounded-xl bg-coklat-50 px-4 font-semibold text-coklat">
                  <MessageSquareText className="size-5" aria-hidden="true" /> Lisan melalui pengurus RT
                </p>
              </div>
              {pelapor === TANPA_AKUN && (
                <>
                  <Field label="Nama pelapor" wajib galat={galat.namaManual}>
                    {({ id, invalid }) => <Input id={id} aria-invalid={invalid} value={namaManual} onChange={(e) => setNamaManual(e.target.value)} maxLength={80} />}
                  </Field>
                  <Field label="Alamat pelapor">
                    {({ id }) => <Input id={id} value={alamatManual} onChange={(e) => setAlamatManual(e.target.value)} maxLength={120} placeholder="Gg. Kenanga No. 3" />}
                  </Field>
                </>
              )}
            </div>
            <PilihKategori nilai={d.kategori} ubah={set('kategori')} galat={galat.kategori} />
            <div className="grid gap-5 md:grid-cols-2">
              <Field label="Judul singkat" wajib galat={galat.judul}>
                {({ id, invalid }) => <Input id={id} aria-invalid={invalid} value={d.judul} onChange={set('judul')} maxLength={120} placeholder="Lampu jalan padam depan musala" />}
              </Field>
              <Field label="Lokasi" wajib galat={galat.lokasi}>
                {({ id, invalid }) => <Input id={id} aria-invalid={invalid} value={d.lokasi} onChange={set('lokasi')} maxLength={160} placeholder="Depan Musala Al-Ikhlas" />}
              </Field>
            </div>
            <Field label="Uraian" wajib galat={galat.uraian}>
              {({ id, invalid }) => <TextArea id={id} aria-invalid={invalid} value={d.uraian} onChange={set('uraian')} maxLength={1000} />}
            </Field>
            <div>
              <p className="mb-2 text-sm font-semibold text-abu-900">Foto (opsional)</p>
              <PemilihFoto berkas={foto} ubah={setFoto} />
            </div>
            {galatKirim && <KotakInfo nada="bahaya">{galatKirim}</KotakInfo>}
            <div className="flex flex-col-reverse gap-3 border-t border-abu-200 pt-5 sm:flex-row sm:justify-end">
              <Tombol type="button" varian="garis" besar onClick={() => nav('/app/rt')}>Batal</Tombol>
              <Tombol type="submit" besar memuat={kirim} disabled={kirim}>
                {!kirim && <Save className="size-5" />} Simpan Pengaduan
              </Tombol>
            </div>
          </Kartu>

          <aside className="grid gap-4">
            <KotakInfo nada="coklat" Ikon={MessageSquareText}>
              Untuk warga yang menyampaikan pengaduan secara lisan. Pengaduan tercatat atas nama pelapor dan masuk ke Pengurus RW seperti pengaduan lain.
            </KotakInfo>
            {namaPelapor && (
              <Kartu className="p-5">
                <h2 className="font-bold text-abu-900">Data pelapor</h2>
                <div className="mt-4 flex items-center gap-3">
                  <Avatar nama={namaPelapor} className="size-11 text-sm" />
                  <div>
                    <p className="font-semibold text-abu-900">{namaPelapor}</p>
                    <p className="text-sm text-abu-500">{dipilih ? 'Punya akun' : 'Tanpa akun'} · {rtLabel(profil.rt)}</p>
                  </div>
                </div>
                <dl className="mt-4 grid gap-3 text-[0.95rem]">
                  <Baris label="Alamat" nilai={alamatPelapor || '-'} />
                  <Baris label="Pengaduan sebelumnya" nilai={sebelumnya} />
                </dl>
              </Kartu>
            )}
            <KotakInfo>Setelah disimpan, sistem memberi nomor tiket. Sampaikan nomor itu kepada pelapor.</KotakInfo>
          </aside>
        </form>
      </Isi>

      <Modal buka={Boolean(hasil)} tutup={() => nav('/app/rt')} judul="Pengaduan lisan tersimpan">
        {hasil && (
          <div className="grid gap-4">
            <div className="flex items-center gap-3 rounded-2xl bg-st-selesai-bg p-4 text-st-selesai">
              <Check className="size-6 shrink-0" aria-hidden="true" />
              <p>Sampaikan nomor tiket ini kepada {namaPelapor}.</p>
            </div>
            <div className="flex items-center justify-between gap-3 rounded-2xl bg-abu-50 p-4">
              <p className="tabular-nums text-2xl font-bold text-abu-900">{hasil.nomor_tiket}</p>
              <TombolSalin teks={hasil.nomor_tiket} />
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <Tombol varian="garis" onClick={() => window.location.reload()}>Catat Pengaduan Lain</Tombol>
              <Tombol as={Link} to={`/app/rt/pengaduan/${hasil.id}`}>Lihat Pengaduan</Tombol>
            </div>
          </div>
        )}
      </Modal>
    </>
  )
}
