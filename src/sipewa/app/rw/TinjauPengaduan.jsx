import { useState } from 'react'
import { useNavigate, useParams } from 'react-router'
import { CheckCircle2, CornerUpRight, Trash2, Undo2 } from 'lucide-react'
import { useAuth, pesanGalat } from '../../AuthProvider'
import { supabase } from '../../../lib/supabase'
import { Field, Kartu, KotakInfo, TextArea, Tombol, formatTanggal, rtLabel } from '../../ui'
import { lamaTeks, menungguTutup } from '../../data'
import { Isi, KepalaHalaman, useKerangka } from '../Kerangka'
import { Baris, GagalMuat, GaleriFoto, Kosong, Memuat, Modal, RiwayatPenanganan, RincianPengaduan } from '../komponen'
import { useDetailPengaduan } from '../warga/DetailWarga'
import { ModalDisposisi } from './PengaduanMasuk'
import { ModalHapus, bisaDihapus } from './HapusPengaduan'

/** D3 · DD5 · Tinjau, disposisi, dan tutup pengaduan */
export default function TinjauPengaduan() {
  const { id } = useParams()
  const nav = useNavigate()
  const { profil } = useAuth()
  const { segarkan } = useKerangka()
  const { p, riwayat, memuat, galat, muat } = useDetailPengaduan(id)
  const [modal, setModal] = useState(null)
  const [catatan, setCatatan] = useState('')
  const [kirim, setKirim] = useState(false)
  const [galatAksi, setGalatAksi] = useState('')
  const [pesan, setPesan] = useState('')

  const ubah = async (isi, teks) => {
    setKirim(true)
    setGalatAksi('')
    const { error } = await supabase.from('pengaduan').update(isi).eq('id', p.id)
    setKirim(false)
    if (error) return setGalatAksi(pesanGalat(error))
    setModal(null)
    setCatatan('')
    setPesan(teks)
    await muat()
    segarkan()
  }

  const tinjau = p && menungguTutup(p)
  const rLaporan = [...(riwayat ?? [])].reverse().find((r) => r.jenis === 'laporan' || r.status === 'diproses')
  const waktu = (s) => (riwayat ?? []).find((r) => r.status === s)?.created_at

  return (
    <>
      <KepalaHalaman
        jejak={`${profil.jabatan || 'Pengurus RW 05'} · Pengaduan Masuk / ${tinjau ? 'Tinjau' : 'Detail'}`}
        judul={p ? `${tinjau ? 'Tinjau & Tutup ' : ''}${p.nomor_tiket}` : 'Detail Pengaduan'}
        kembali="/app/rw/pengaduan"
        aksi={
          p && (
            <>
              {p.status === 'baru' && <Tombol onClick={() => setModal('disposisi')}><CornerUpRight className="size-5" />Disposisikan</Tombol>}
              {tinjau && (
                <>
                  <Tombol varian="garis" onClick={() => setModal('kembali')}><Undo2 className="size-5" />Kembalikan ke RT</Tombol>
                  <Tombol onClick={() => setModal('tutup')}><CheckCircle2 className="size-5" />Tutup Pengaduan</Tombol>
                </>
              )}
              {bisaDihapus(p) && (
                <Tombol varian="bahaya" onClick={() => setModal('hapus')}><Trash2 className="size-5" />Hapus Pengaduan</Tombol>
              )}
            </>
          )
        }
      />
      <Isi>
        {galat ? (
          <GagalMuat ulang={muat} />
        ) : memuat ? (
          <Memuat />
        ) : !p ? (
          <Kosong judul="Pengaduan tidak ditemukan" />
        ) : (
          <>
            {pesan && <KotakInfo nada="susu" Ikon={CheckCircle2} className="mb-5">{pesan}</KotakInfo>}
            {tinjau && (
              <div className="mb-5 flex gap-3 rounded-2xl bg-st-selesai-bg p-4 text-[0.98rem] text-st-selesai">
                <CheckCircle2 className="mt-0.5 size-5 shrink-0" aria-hidden="true" />
                <p>
                  {rtLabel(p.rt)} melaporkan pengaduan ini selesai ditangani pada {formatTanggal(p.dilaporkan_selesai, true)}. Periksa foto dan catatan sebelum menutup.
                </p>
              </div>
            )}
            <div className="grid gap-5 lg:grid-cols-[1.4fr_1fr] lg:items-start">
              {tinjau ? (
                <Kartu className="p-4 sm:p-6">
                  <h2 className="text-[1.4rem] font-bold text-abu-900">{p.judul}</h2>
                  <p className="mt-1 text-[0.95rem] text-abu-500">
                    <span className="tabular-nums">{p.nomor_tiket}</span> · {rtLabel(p.rt)} · Pelapor {p.pelapor?.nama ?? p.nama_pelapor}
                  </p>
                  <div className="mt-5 grid gap-4 sm:grid-cols-2">
                    <div>
                      <GaleriFoto foto={(p.foto ?? []).filter((f) => f.jenis === 'laporan')} label="Sebelum" tinggi="aspect-[4/3]" />
                      <p className="mt-2 text-sm text-abu-500">Sebelum · foto pelapor</p>
                    </div>
                    <div>
                      <GaleriFoto foto={(p.foto ?? []).filter((f) => f.jenis === 'hasil')} label="Sesudah" kosong="RT tidak melampirkan foto hasil" tinggi="aspect-[4/3]" />
                      <p className="mt-2 text-sm text-abu-500">Sesudah · foto {rtLabel(p.rt)}</p>
                    </div>
                  </div>
                  {rLaporan?.catatan && (
                    <div className="mt-5 rounded-2xl bg-abu-50 p-4">
                      <p className="font-bold text-abu-900">Catatan tindakan {rtLabel(p.rt)}</p>
                      <p className="mt-1.5 whitespace-pre-line text-abu-700">{rLaporan.catatan}</p>
                      <p className="mt-2 text-sm text-abu-500">{rLaporan.oleh_label ?? `Pengurus ${rtLabel(p.rt)}`} · {formatTanggal(rLaporan.created_at, true)}</p>
                    </div>
                  )}
                  <div className="mt-5 border-t border-abu-200 pt-5">
                    <h3 className="font-bold text-abu-900">Uraian pelapor</h3>
                    <p className="mt-2 whitespace-pre-line text-abu-700">{p.uraian}</p>
                  </div>
                </Kartu>
              ) : (
                <RincianPengaduan p={p} tampilPelapor />
              )}

              <div className="grid gap-5">
                <Kartu className="p-5 sm:p-6">
                  <h2 className="text-lg font-bold text-abu-900">Ringkasan</h2>
                  <dl className="mt-4 grid gap-3.5 text-[0.95rem]">
                    <Baris label="Diterima" nilai={formatTanggal(p.created_at, true)} />
                    {waktu('didisposisikan') && <Baris label="Didisposisikan" nilai={formatTanggal(waktu('didisposisikan'), true)} />}
                    {p.dilaporkan_selesai && <Baris label="Dilaporkan selesai" nilai={formatTanggal(p.dilaporkan_selesai, true)} />}
                    {waktu('selesai') && <Baris label="Ditutup" nilai={formatTanggal(waktu('selesai'), true)} />}
                    <Baris label="Lama penanganan" nilai={lamaTeks(p.created_at, waktu('selesai') ?? p.dilaporkan_selesai ?? undefined)} />
                    <Baris label="Penanggung jawab" nilai={`Pengurus ${rtLabel(p.rt)}`} />
                  </dl>
                </Kartu>
                {tinjau && <KotakInfo>Setelah ditutup, status berubah menjadi Selesai dan pelapor menerima notifikasi.</KotakInfo>}
                <RiwayatPenanganan p={p} riwayat={riwayat} />
              </div>
            </div>
          </>
        )}
      </Isi>

      <ModalHapus
        p={modal === 'hapus' ? p : null}
        tutup={() => setModal(null)}
        selesai={(x) => {
          segarkan()
          nav('/app/rw/pengaduan', { replace: true, state: { terhapus: x.nomor_tiket } })
        }}
      />

      <Modal buka={modal === 'disposisi'} tutup={() => setModal(null)} judul="Disposisikan Pengaduan" lebar="max-w-xl">
        <ModalDisposisi
          p={p}
          tutup={() => setModal(null)}
          selesai={async () => {
            setModal(null)
            setPesan('Pengaduan sudah diteruskan dan pengurus RT dikabari.')
            await muat()
            segarkan()
          }}
        />
      </Modal>

      <Modal buka={modal === 'tutup' || modal === 'kembali'} tutup={() => setModal(null)} judul={modal === 'tutup' ? 'Tutup pengaduan' : 'Kembalikan ke RT'}>
        <form
          className="grid gap-4"
          onSubmit={(e) => {
            e.preventDefault()
            if (modal === 'tutup')
              ubah({ status: 'selesai', catatan_terakhir: catatan.trim() || 'Sudah diperiksa. Terima kasih atas laporan Anda.' }, 'Pengaduan ditutup. Pelapor sudah dikabari.')
            else if (catatan.trim().length >= 5)
              ubah({ status: 'didisposisikan', dilaporkan_selesai: null, catatan_terakhir: catatan.trim() }, `Pengaduan dikembalikan ke Pengurus ${rtLabel(p.rt)}.`)
          }}
        >
          <p className="text-abu-700">
            {modal === 'tutup'
              ? 'Status menjadi Selesai. Tulis pesan penutup untuk pelapor bila perlu.'
              : `Tulis apa yang masih perlu dikerjakan. Pengurus ${rtLabel(p?.rt)} menerima notifikasi.`}
          </p>
          <Field label={modal === 'tutup' ? 'Pesan penutup (opsional)' : 'Alasan dikembalikan'} wajib={modal === 'kembali'}>
            {({ id }) => <TextArea id={id} value={catatan} onChange={(e) => setCatatan(e.target.value)} maxLength={300} className="min-h-24" />}
          </Field>
          {galatAksi && <KotakInfo nada="bahaya">{galatAksi}</KotakInfo>}
          <div className="grid grid-cols-2 gap-3">
            <Tombol type="button" varian="garis" onClick={() => setModal(null)}>Batal</Tombol>
            <Tombol type="submit" memuat={kirim} disabled={kirim || (modal === 'kembali' && catatan.trim().length < 5)}>
              {modal === 'tutup' ? 'Tutup Pengaduan' : 'Kembalikan'}
            </Tombol>
          </div>
        </form>
      </Modal>
    </>
  )
}
