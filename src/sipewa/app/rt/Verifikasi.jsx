import { useState } from 'react'
import { Check, Eye, EyeOff, MapPin, Phone, X } from 'lucide-react'
import { useAuth, pesanGalat } from '../../AuthProvider'
import { supabase } from '../../../lib/supabase'
import { Avatar, Field, Kartu, KotakInfo, LencanaStatus, TextArea, Tombol, formatTanggal, rtLabel, samarkanNik } from '../../ui'
import { useMuat } from '../../data'
import { Isi, KepalaHalaman, useKerangka } from '../Kerangka'
import { GagalMuat, Kosong, Memuat, Modal, TabSaring } from '../komponen'

const ALASAN_CEPAT = ['NIK tidak sesuai Kartu Keluarga', 'Alamat bukan wilayah RT ini', 'Nama tidak terdaftar di data warga']

function KartuWarga({ w, setujui, tolak, sibuk }) {
  const [lihatNik, setLihatNik] = useState(false)
  return (
    <Kartu className="p-4 sm:p-5">
      <div className="flex items-start gap-3">
        <Avatar nama={w.nama} foto={w.foto_profil} />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <p className="text-[1.05rem] font-bold text-abu-900">{w.nama}</p>
            <LencanaStatus status={w.status} />
          </div>
          <p className="text-sm text-abu-500">@{w.username} · daftar {formatTanggal(w.created_at)}</p>
        </div>
      </div>
      <dl className="mt-4 grid gap-2.5 text-[0.95rem] sm:grid-cols-2">
        <div className="flex items-center gap-2 text-abu-700 sm:col-span-2">
          <dt className="sr-only">NIK</dt>
          <dd className="tabular-nums">NIK {lihatNik ? w.nik : samarkanNik(w.nik)}</dd>
          <button
            type="button"
            onClick={() => setLihatNik((x) => !x)}
            className="inline-flex min-h-9 items-center gap-1 rounded-lg px-2 text-sm font-semibold text-hijau hover:bg-susu-50"
          >
            {lihatNik ? <EyeOff className="size-4" /> : <Eye className="size-4" />} {lihatNik ? 'Sembunyikan' : 'Tampilkan'}
          </button>
        </div>
        <div className="flex items-start gap-2 text-abu-700">
          <MapPin className="mt-0.5 size-4 shrink-0 text-abu-400" aria-hidden="true" />
          <dd>{w.alamat || '-'} · {rtLabel(w.rt)}</dd>
        </div>
        <div className="flex items-center gap-2 text-abu-700">
          <Phone className="size-4 shrink-0 text-abu-400" aria-hidden="true" />
          <dd>{w.telepon ? <a href={`tel:${w.telepon}`} className="underline">{w.telepon}</a> : '-'}</dd>
        </div>
      </dl>
      {w.status === 'ditolak' && w.alasan_tolak && <KotakInfo nada="bahaya" className="mt-4">Alasan: {w.alasan_tolak}</KotakInfo>}
      {w.status === 'menunggu' && (
        <div className="mt-4 grid grid-cols-2 gap-3 border-t border-abu-200 pt-4">
          <Tombol varian="bahaya" onClick={() => tolak(w)} disabled={sibuk}>
            <X className="size-5" /> Tolak
          </Tombol>
          <Tombol onClick={() => setujui(w)} memuat={sibuk === w.id} disabled={Boolean(sibuk)}>
            {sibuk !== w.id && <Check className="size-5" />} Setujui
          </Tombol>
        </div>
      )}
    </Kartu>
  )
}

/** C3 · DC3 · Verifikasi akun warga */
export default function Verifikasi() {
  const { profil } = useAuth()
  const { segarkan } = useKerangka()
  const [tab, setTab] = useState('menunggu')
  const [sibuk, setSibuk] = useState(null)
  const [galat, setGalat] = useState('')
  const [target, setTarget] = useState(null)
  const [alasan, setAlasan] = useState('')
  const { data, galat: galatMuat, memuat, muat } = useMuat(
    (db) => db.from('profiles').select('*').eq('peran', 'warga').eq('rt', profil.rt).order('created_at', { ascending: false }),
    [profil.rt]
  )
  const semua = data ?? []
  const tampil = semua.filter((w) => w.status === tab)

  const ubahStatus = async (w, status, alasanTolak = null) => {
    setSibuk(w.id)
    setGalat('')
    const { error } = await supabase.from('profiles').update({ status, alasan_tolak: alasanTolak }).eq('id', w.id)
    setSibuk(null)
    if (error) return setGalat(pesanGalat(error))
    setTarget(null)
    setAlasan('')
    await muat(true)
    segarkan()
  }

  return (
    <>
      <KepalaHalaman jejak={`Pengurus ${rtLabel(profil.rt)} · RW 05`} judul="Verifikasi Akun Warga" />
      <Isi>
        <KotakInfo nada="coklat" className="mb-5">
          Cocokkan nama, NIK, dan alamat dengan Kartu Keluarga warga {rtLabel(profil.rt)} sebelum menyetujui. NIK disamarkan; tekan Tampilkan bila perlu.
        </KotakInfo>
        <TabSaring
          pilihan={[
            { nilai: 'menunggu', label: 'Menunggu', jumlah: semua.filter((w) => w.status === 'menunggu').length },
            { nilai: 'aktif', label: 'Aktif', jumlah: semua.filter((w) => w.status === 'aktif').length },
            { nilai: 'ditolak', label: 'Ditolak', jumlah: semua.filter((w) => w.status === 'ditolak').length },
          ]}
          aktif={tab}
          ubah={setTab}
        />
        {galat && <KotakInfo nada="bahaya" className="mt-4">{galat}</KotakInfo>}
        <div className="mt-5">
          {galatMuat ? (
            <GagalMuat ulang={muat} />
          ) : memuat ? (
            <Memuat baris={3} />
          ) : tampil.length ? (
            <div className="grid gap-4 md:grid-cols-2">
              {tampil.map((w) => (
                <KartuWarga key={w.id} w={w} sibuk={sibuk} setujui={(x) => ubahStatus(x, 'aktif')} tolak={setTarget} />
              ))}
            </div>
          ) : (
            <Kosong
              judul={tab === 'menunggu' ? 'Tidak ada pendaftar baru' : 'Belum ada data'}
              isi={tab === 'menunggu' ? 'Pendaftaran warga baru di RT Anda akan tampil di sini dan Anda mendapat notifikasi.' : null}
            />
          )}
        </div>
      </Isi>

      <Modal buka={Boolean(target)} tutup={() => setTarget(null)} judul="Tolak pendaftaran">
        {target && (
          <form
            onSubmit={(e) => {
              e.preventDefault()
              if (alasan.trim().length >= 5) ubahStatus(target, 'ditolak', alasan.trim())
            }}
            className="grid gap-4"
          >
            <p className="text-abu-700">
              Pendaftaran <b>{target.nama}</b> akan ditolak. Warga dapat memperbaiki data lalu mendaftar ulang.
            </p>
            <div className="flex flex-wrap gap-2">
              {ALASAN_CEPAT.map((a) => (
                <button key={a} type="button" onClick={() => setAlasan(a)} className="min-h-10 rounded-full border border-abu-200 px-3.5 text-sm font-medium hover:border-hijau">
                  {a}
                </button>
              ))}
            </div>
            <Field label="Alasan penolakan" wajib bantuan="Alasan ini dikirim ke warga.">
              {({ id }) => <TextArea id={id} value={alasan} onChange={(e) => setAlasan(e.target.value)} maxLength={200} className="min-h-24" />}
            </Field>
            <div className="grid grid-cols-2 gap-3">
              <Tombol type="button" varian="garis" onClick={() => setTarget(null)}>Batal</Tombol>
              <Tombol type="submit" className="bg-st-tolak hover:bg-st-tolak/90" disabled={alasan.trim().length < 5 || Boolean(sibuk)} memuat={Boolean(sibuk)}>
                Tolak Pendaftaran
              </Tombol>
            </div>
          </form>
        )}
      </Modal>
    </>
  )
}
