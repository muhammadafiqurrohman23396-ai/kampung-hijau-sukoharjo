import { useEffect } from 'react'
import { Link, Navigate, useNavigate } from 'react-router'
import { Clock, X, Info } from 'lucide-react'
import TataLetakAuth from './TataLetakAuth'
import { KotakInfo, LencanaStatus, Tombol, formatTanggal, rtLabel } from '../ui'
import { berandaPeran, useAuth } from '../AuthProvider'

function Baris({ label, children, susun }) {
  return (
    <div className={`border-t border-abu-200 py-3 first:border-t-0 first:pt-0 last:pb-0 ${susun ? '' : 'flex items-center justify-between gap-4'}`}>
      <dt className="text-[0.95rem] text-abu-500">{label}</dt>
      <dd className={`font-semibold text-abu-900 ${susun ? 'mt-1.5 text-base leading-snug' : 'text-right text-[0.95rem]'}`}>{children}</dd>
    </div>
  )
}

function PanelKiri({ ditolak }) {
  return (
    <>
      <p className="text-sm font-semibold uppercase tracking-[0.12em] text-coklat-muda">Status pendaftaran</p>
      <h1 className="mt-4 text-[2.4rem] font-bold leading-[1.12] xl:text-[2.8rem]">
        {ditolak ? 'Data belum cocok dengan Kartu Keluarga' : 'Tinggal satu langkah lagi'}
      </h1>
      <p className="mt-5 text-lg leading-relaxed text-white/85">
        {ditolak
          ? 'Perbaiki data sesuai Kartu Keluarga, lalu kirim ulang. Pengurus RT akan memeriksanya kembali.'
          : 'Pengurus RT mencocokkan data Anda dengan Kartu Keluarga. Setelah akun aktif, Anda bisa langsung membuat pengaduan.'}
      </p>
    </>
  )
}

/** A3 / DA3 · Menunggu verifikasi, A4 · Pendaftaran ditolak */
export default function StatusAkun() {
  const { profil, memuat, keluar, muatUlangProfil } = useAuth()
  const nav = useNavigate()

  // periksa ulang status tiap 20 detik selama menunggu
  useEffect(() => {
    if (profil?.status !== 'menunggu') return
    const t = setInterval(() => muatUlangProfil(), 20000)
    return () => clearInterval(t)
  }, [profil?.status, muatUlangProfil])

  if (memuat) return null
  if (!profil) return <Navigate to="/masuk" replace />
  if (profil.status === 'aktif') return <Navigate to={berandaPeran(profil)} replace />

  const ditolak = profil.status === 'ditolak'
  const keMasuk = async () => {
    await keluar()
    nav('/masuk', { replace: true })
  }

  return (
    <TataLetakAuth kiri={<PanelKiri ditolak={ditolak} />} kepalaHp={false}>
      <div className="text-center">
        <span className={`mx-auto grid size-28 place-items-center rounded-full ${ditolak ? 'bg-st-tolak-bg' : 'bg-coklat-50'}`}>
          <span className={`grid size-20 place-items-center rounded-full text-white ${ditolak ? 'bg-st-tolak' : 'bg-coklat-muda'}`}>
            {ditolak ? <X className="size-9" strokeWidth={2.2} /> : <Clock className="size-9" strokeWidth={2.2} />}
          </span>
        </span>
        <h2 className="mt-6 text-[1.6rem] font-bold">{ditolak ? 'Pendaftaran Ditolak' : 'Pendaftaran Terkirim'}</h2>
        <p className="mx-auto mt-3 max-w-[22rem] text-[0.98rem] leading-relaxed text-abu-500">
          {ditolak
            ? `Pengurus ${rtLabel(profil.rt)} tidak dapat mencocokkan data Anda dengan Kartu Keluarga.`
            : `Pengurus ${rtLabel(profil.rt)} akan mencocokkan data Anda dengan Kartu Keluarga. Anda menerima notifikasi setelah akun aktif.`}
        </p>
      </div>

      <dl className="mt-6 rounded-2xl border border-abu-200 bg-white p-5">
        <Baris label="Status akun">
          <LencanaStatus status={profil.status} />
        </Baris>
        {ditolak ? (
          <>
            <Baris label="Alasan dari pengurus RT" susun>
              {profil.alasan_tolak || '-'}
            </Baris>
            <Baris label="Ditinjau oleh">Pengurus {rtLabel(profil.rt)}</Baris>
            <Baris label="Tanggal">{formatTanggal(profil.ditinjau_pada, true)}</Baris>
          </>
        ) : (
          <>
            <Baris label="Nama">{profil.nama}</Baris>
            <Baris label="Wilayah">{rtLabel(profil.rt)} · RW 05</Baris>
            <Baris label="Diverifikasi oleh">Pengurus {rtLabel(profil.rt)}</Baris>
            <Baris label="Tanggal daftar">{formatTanggal(profil.created_at, true)}</Baris>
          </>
        )}
      </dl>

      <KotakInfo nada="abu" Ikon={Info} className="mt-5">
        {ditolak
          ? 'Periksa kembali NIK dan alamat, lalu daftar ulang. Anda juga dapat menemui pengurus RT dengan membawa Kartu Keluarga.'
          : 'Pastikan nama, NIK, dan alamat sama dengan Kartu Keluarga agar pendaftaran tidak ditolak.'}
      </KotakInfo>

      <div className="mt-8 grid gap-3">
        {ditolak && (
          <Tombol as={Link} to="/daftar" besar penuh>
            Daftar Ulang
          </Tombol>
        )}
        <Tombol varian="garis" besar penuh onClick={keMasuk}>
          Kembali ke Halaman Masuk
        </Tombol>
      </div>
    </TataLetakAuth>
  )
}
