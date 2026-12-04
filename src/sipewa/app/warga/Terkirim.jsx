import { useState } from 'react'
import { Link, useLocation, useParams } from 'react-router'
import { BellRing, Check, Copy, Inbox, Wrench } from 'lucide-react'
import { KATEGORI, Kartu, KotakInfo, Tombol, formatTanggal, rtLabel } from '../../ui'
import { useMuat } from '../../data'
import { Isi, KepalaHalaman } from '../Kerangka'
import { Baris, LencanaPengaduan, Memuat } from '../komponen'

export function TombolSalin({ teks, label = 'Salin' }) {
  const [ok, setOk] = useState(false)
  return (
    <Tombol
      type="button"
      varian="garis"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(teks)
          setOk(true)
          setTimeout(() => setOk(false), 2000)
        } catch {
          /* peramban lama: abaikan */
        }
      }}
    >
      {ok ? <Check className="size-4 text-st-selesai" /> : <Copy className="size-4" />} {ok ? 'Tersalin' : label}
    </Tombol>
  )
}

/** B3 · DB4 · Pengaduan Terkirim */
export default function Terkirim() {
  const { id } = useParams()
  const { state } = useLocation()
  const { data: p, memuat } = useMuat((db) => db.from('pengaduan').select('*').eq('id', id).single(), [id])

  return (
    <>
      <KepalaHalaman jejak="Warga · Buat Pengaduan / Terkirim" judul="Pengaduan Terkirim" />
      <Isi lebar="max-w-[720px]">
        {memuat || !p ? (
          <Memuat baris={3} />
        ) : (
          <Kartu className="p-5 text-center sm:p-8">
            <span className="mx-auto grid size-24 place-items-center rounded-full bg-st-selesai-bg">
              <span className="grid size-16 place-items-center rounded-full bg-st-selesai text-white">
                <Check className="size-8" strokeWidth={3} aria-hidden="true" />
              </span>
            </span>
            <h2 className="mt-5 text-2xl font-bold text-abu-900">Pengaduan Terkirim</h2>
            <p className="mt-2 text-abu-500">Simpan nomor tiket untuk memantau penanganan pengaduan Anda.</p>

            <div className="mt-6 flex items-center justify-between gap-3 rounded-2xl bg-abu-50 p-4 text-left sm:p-5">
              <div>
                <p className="text-sm text-abu-500">Nomor tiket</p>
                <p className="tabular-nums text-[1.6rem] font-bold text-abu-900 sm:text-[1.9rem]">{p.nomor_tiket}</p>
              </div>
              <TombolSalin teks={p.nomor_tiket} />
            </div>

            <dl className="mt-6 grid gap-3.5 text-left text-[0.95rem]">
              <Baris label="Status" nilai={<LencanaPengaduan p={p} />} />
              <Baris label="Kategori" nilai={KATEGORI[p.kategori]?.label} />
              <Baris label="Dikirim" nilai={formatTanggal(p.created_at, true)} />
              <Baris label="Diterima oleh" nilai="Pengurus RW 05" />
            </dl>

            {state?.fotoGagal && (
              <KotakInfo nada="coklat" className="mt-5 text-left">
                Pengaduan tersimpan, tetapi foto gagal diunggah. Anda tetap bisa memantau pengaduan ini.
              </KotakInfo>
            )}

            <ul className="mt-6 grid gap-3 text-left sm:grid-cols-3">
              {[
                [Inbox, `Pengurus RW memeriksa lalu meneruskan ke ${rtLabel(p.rt)}.`],
                [Wrench, `Pengurus ${rtLabel(p.rt)} menindaklanjuti dan mengunggah foto hasil.`],
                [BellRing, 'Anda menerima notifikasi setiap status berubah.'],
              ].map(([Ikon, t]) => (
                <li key={t} className="rounded-2xl bg-abu-50 p-4 text-[0.95rem] leading-snug text-abu-700">
                  <span className="mb-2 grid size-9 place-items-center rounded-full bg-hijau text-white">
                    <Ikon className="size-[18px]" aria-hidden="true" />
                  </span>
                  {t}
                </li>
              ))}
            </ul>

            <div className="mt-7 grid gap-3 sm:grid-cols-2">
              <Tombol as={Link} to="/app/warga" varian="garis" besar>Kembali ke Beranda</Tombol>
              <Tombol as={Link} to={`/app/warga/pengaduan/${p.id}`} besar>Lihat Detail Pengaduan</Tombol>
            </div>
          </Kartu>
        )}
      </Isi>
    </>
  )
}
