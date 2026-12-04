import { useState } from 'react'
import { Link, useLocation, useSearchParams } from 'react-router'
import { CornerUpRight, Trash2 } from 'lucide-react'
import { useAuth, pesanGalat } from '../../AuthProvider'
import { supabase } from '../../../lib/supabase'
import { Field, Input, Kartu, KotakInfo, LencanaKategori, TextArea, Tombol, rtLabel } from '../../ui'
import { KOLOM_PENGADUAN, menungguTutup, namaPelapor, useMuat } from '../../data'
import { Isi, KepalaHalaman, useKerangka } from '../Kerangka'
import { DaftarPengaduan, GagalMuat, Kosong, LencanaPengaduan, Memuat, Modal, OpsiKartu, TabSaring } from '../komponen'
import { PitaCari, cocokCari } from '../warga/PengaduanSaya'
import { ModalHapus, bisaDihapus } from './HapusPengaduan'

const RT = [1, 2, 3, 4, 5, 6, 7, 8]

export const SARING_RW = {
  semua: () => true,
  baru: (p) => p.status === 'baru',
  tinjau: (p) => menungguTutup(p),
  didisposisikan: (p) => p.status === 'didisposisikan',
  diproses: (p) => p.status === 'diproses' && !menungguTutup(p),
  selesai: (p) => p.status === 'selesai',
  ditolak: (p) => p.status === 'ditolak',
}

/** Modal disposisi (DD2): pilih RT tujuan, catatan, atau tolak pengaduan. */
export function ModalDisposisi({ p, tutup, selesai }) {
  const { data: pengurus } = useMuat((db) => db.from('profiles').select('nama, rt').eq('peran', 'rt').eq('status', 'aktif'), [])
  const { data: aktifRt } = useMuat((db) => db.from('pengaduan').select('rt').in('status', ['didisposisikan', 'diproses']), [])
  const [rt, setRt] = useState(p?.rt ?? 1)
  const [catatan, setCatatan] = useState('')
  const [mode, setMode] = useState('disposisi')
  const [kirim, setKirim] = useState(false)
  const [galat, setGalat] = useState('')

  if (!p) return null
  const simpan = async (e) => {
    e.preventDefault()
    if (mode === 'tolak' && catatan.trim().length < 5) return setGalat('Tulis alasan penolakan untuk pelapor.')
    setKirim(true)
    setGalat('')
    const ubah =
      mode === 'tolak'
        ? { status: 'ditolak', catatan_terakhir: catatan.trim() }
        : { status: 'didisposisikan', rt: Number(rt), catatan_terakhir: catatan.trim() || `Diteruskan ke Pengurus ${rtLabel(rt)} sesuai wilayah pelapor.` }
    const { error } = await supabase.from('pengaduan').update(ubah).eq('id', p.id)
    setKirim(false)
    if (error) return setGalat(pesanGalat(error))
    selesai()
  }

  return (
    <form onSubmit={simpan} className="grid gap-4">
      <div className="rounded-2xl bg-abu-50 p-4">
        <div className="flex flex-wrap gap-2">
          <LencanaKategori kategori={p.kategori} />
          <LencanaPengaduan p={p} />
        </div>
        <p className="mt-2 font-bold text-abu-900">
          <span className="tabular-nums">{p.nomor_tiket}</span> · {p.judul}
        </p>
        <p className="mt-1 text-sm text-abu-500">Pelapor: {namaPelapor(p)} · {p.lokasi} ({rtLabel(p.rt)})</p>
      </div>

      <TabSaring
        label="Tindakan"
        pilihan={[
          { nilai: 'disposisi', label: 'Disposisikan ke RT' },
          { nilai: 'tolak', label: 'Tolak pengaduan' },
        ]}
        aktif={mode}
        ubah={setMode}
      />

      {mode === 'disposisi' ? (
        <fieldset className="grid gap-2">
          <legend className="mb-2 text-sm font-semibold text-abu-900">Pilih RT tujuan</legend>
          {RT.map((n) => {
            const ketua = (pengurus ?? []).find((x) => x.rt === n)
            const jml = (aktifRt ?? []).filter((x) => x.rt === n).length
            return (
              <OpsiKartu
                key={n}
                nama="rt-tujuan"
                nilai={n}
                terpilih={Number(rt)}
                ubah={setRt}
                judul={
                  <span className="flex flex-wrap items-center gap-x-3 gap-y-1">
                    {rtLabel(n)}
                    <span className="font-normal text-abu-500">{ketua?.nama ?? 'Belum ada pengurus'}</span>
                    {n === p.rt && <span className="rounded-full bg-st-selesai-bg px-2 py-0.5 text-[0.8rem] font-semibold text-st-selesai">Sesuai alamat pelapor</span>}
                  </span>
                }
                kanan={<span className="shrink-0 text-sm text-abu-500">{jml} aktif</span>}
              />
            )
          })}
        </fieldset>
      ) : (
        <KotakInfo nada="coklat">
          Gunakan bila pengaduan bukan kewenangan RT/RW (misal jalan raya, PDAM, PLN) atau isinya tidak jelas. Pelapor menerima alasan Anda.
        </KotakInfo>
      )}

      <Field label={mode === 'tolak' ? 'Alasan untuk pelapor' : 'Catatan untuk RT (opsional)'} wajib={mode === 'tolak'}>
        {({ id }) =>
          mode === 'tolak' ? (
            <TextArea id={id} value={catatan} onChange={(e) => setCatatan(e.target.value)} maxLength={300} className="min-h-24" placeholder="Jalan raya adalah kewenangan pemerintah kota. Silakan laporkan melalui aplikasi WargaKu." />
          ) : (
            <Input id={id} value={catatan} onChange={(e) => setCatatan(e.target.value)} maxLength={300} placeholder="Mohon koordinasi kerja bakti warga" />
          )
        }
      </Field>
      {galat && <KotakInfo nada="bahaya">{galat}</KotakInfo>}
      <div className="grid grid-cols-2 gap-3">
        <Tombol type="button" varian="garis" onClick={tutup}>Batal</Tombol>
        <Tombol type="submit" memuat={kirim} disabled={kirim} className={mode === 'tolak' ? 'bg-st-tolak hover:bg-st-tolak/90' : ''}>
          {mode === 'tolak' ? 'Tolak Pengaduan' : `Disposisikan ke ${rtLabel(rt)}`}
        </Tombol>
      </div>
    </form>
  )
}

/** D2 · DD2 · Pengaduan masuk (semua RT) */
export default function PengaduanMasuk() {
  const { profil } = useAuth()
  const { segarkan } = useKerangka()
  const [param, setParam] = useSearchParams()
  const status = param.get('status') ?? 'semua'
  const q = param.get('q') ?? ''
  const rtSaring = param.get('rt') ?? ''
  const [disposisi, setDisposisi] = useState(null)
  const [hapus, setHapus] = useState(null)
  const { state } = useLocation()
  const [terhapus, setTerhapus] = useState(state?.terhapus ?? '')
  const { data, galat, memuat, muat } = useMuat(
    (db) => db.from('pengaduan').select(KOLOM_PENGADUAN).order('created_at', { ascending: false }),
    []
  )
  const semua = (data ?? []).filter((p) => !rtSaring || p.rt === Number(rtSaring))
  const pilihan = [
    ['semua', 'Semua'],
    ['baru', 'Baru'],
    ['tinjau', 'Perlu ditutup'],
    ['didisposisikan', 'Didisposisikan'],
    ['diproses', 'Diproses'],
    ['selesai', 'Selesai'],
    ['ditolak', 'Ditolak'],
  ]
    .map(([nilai, label]) => ({ nilai, label, jumlah: semua.filter(SARING_RW[nilai]).length }))
    .filter((o) => o.nilai === 'semua' || o.jumlah > 0 || o.nilai === status)
  const tampil = semua.filter(SARING_RW[status] ?? SARING_RW.semua).filter((p) => cocokCari(p, q))
  const ubah = (k, v) => {
    const n = new URLSearchParams(param)
    if (!v || v === 'semua') n.delete(k)
    else n.set(k, v)
    setParam(n, { replace: true })
  }

  const aksi = (p) => {
    if (p.status === 'baru')
      return (
        <Tombol onClick={() => setDisposisi(p)}>
          <CornerUpRight className="size-4" /> Disposisikan
        </Tombol>
      )
    if (menungguTutup(p)) return <Tombol as={Link} to={`/app/rw/pengaduan/${p.id}`} varian="aksen">Tinjau & Tutup</Tombol>
    if (bisaDihapus(p))
      return (
        <span className="inline-flex gap-2">
          <Tombol as={Link} to={`/app/rw/pengaduan/${p.id}`} varian="garis" className="max-md:flex-1">Lihat</Tombol>
          <Tombol varian="bahaya" onClick={() => setHapus(p)} aria-label={`Hapus ${p.nomor_tiket}`} title="Hapus pengaduan" className="px-3">
            <Trash2 className="size-5" />
          </Tombol>
        </span>
      )
    return <Tombol as={Link} to={`/app/rw/pengaduan/${p.id}`} varian="garis">Lihat</Tombol>
  }

  return (
    <>
      <KepalaHalaman jejak={`${profil.jabatan || 'Pengurus RW 05'} · Pengaduan Masuk`} judul="Pengaduan Masuk" />
      <Isi>
        <Kartu className="p-4 sm:p-6">
          <div className="mb-4 flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
            <h2 className="text-lg font-bold text-abu-900">Semua Pengaduan</h2>
            <TabSaring pilihan={pilihan} aktif={status} ubah={(v) => ubah('status', v)} />
          </div>
          <div className="mb-5">
            <TabSaring
              label="Saring RT"
              pilihan={[{ nilai: '', label: 'Semua RT' }, ...RT.map((n) => ({ nilai: String(n), label: rtLabel(n) }))]}
              aktif={rtSaring}
              ubah={(v) => ubah('rt', v)}
            />
          </div>
          {terhapus && (
            <KotakInfo nada="susu" Ikon={Trash2} className="mb-4">
              Pengaduan <b className="tabular-nums">{terhapus}</b> sudah dihapus.
            </KotakInfo>
          )}
          <PitaCari q={q} hapus={() => ubah('q', '')} />
          {galat ? (
            <GagalMuat ulang={muat} />
          ) : memuat ? (
            <Memuat />
          ) : tampil.length ? (
            <DaftarPengaduan daftar={tampil} ke={(p) => `/app/rw/pengaduan/${p.id}`} tampilPelapor tampilRt aksi={aksi} />
          ) : (
            <Kosong judul="Tidak ada pengaduan" isi="Coba pilih penyaring lain atau hapus pencarian." />
          )}
        </Kartu>
      </Isi>

      <ModalHapus
        p={hapus}
        tutup={() => setHapus(null)}
        selesai={async (x) => {
          setHapus(null)
          setTerhapus(x.nomor_tiket)
          await muat(true)
          segarkan()
        }}
      />

      <Modal buka={Boolean(disposisi)} tutup={() => setDisposisi(null)} judul="Disposisikan Pengaduan" lebar="max-w-xl">
        <ModalDisposisi
          key={disposisi?.id}
          p={disposisi}
          tutup={() => setDisposisi(null)}
          selesai={async () => {
            setDisposisi(null)
            await muat(true)
            segarkan()
          }}
        />
      </Modal>
    </>
  )
}
