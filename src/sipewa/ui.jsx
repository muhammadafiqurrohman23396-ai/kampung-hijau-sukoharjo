import { forwardRef, useId } from 'react'
import { ChevronDown, Leaf, Wrench, ShieldAlert, HeartHandshake, Info } from 'lucide-react'
import { supabase } from '../lib/supabase'

/*
  Komponen dasar SIPEWA (padanan "Komponen" di Figma), memakai palet kampung:
  hijau tua menggantikan navy, coklat muda menggantikan emas.
  Ukuran huruf minimal 14 px supaya mudah dibaca warga (catatan desain Figma).
*/

/* ---------------- logo ---------------- */
export function LogoMark({ className = 'size-10', terang = false }) {
  // perisai (lembaga resmi) + atap (lingkungan RT/RW) + titik (warga/lokasi pengaduan)
  return (
    <svg viewBox="0 0 48 56" className={className} aria-hidden="true">
      <path
        d="M24 2 44 9.5v16.8c0 12.6-8.4 22.6-20 27.7C12.4 48.9 4 38.9 4 26.3V9.5Z"
        fill={terang ? '#fff' : 'var(--color-hijau)'}
      />
      <path
        d="m13 27.5 11-10 11 10"
        fill="none"
        stroke={terang ? 'var(--color-hijau)' : '#fff'}
        strokeWidth="4.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="24" cy="34.5" r="3.6" fill="var(--color-coklat-muda)" />
    </svg>
  )
}

export function Logo({ terang = false, sub = 'Pengaduan Warga RT/RW', className = '' }) {
  return (
    <span className={`inline-flex items-center gap-3 ${className}`}>
      <LogoMark terang={terang} className="h-12 w-10 shrink-0" />
      <span className="leading-tight">
        <span className={`block text-xl font-bold tracking-[0.01em] ${terang ? 'text-white' : 'text-hijau'}`}>SIPEWA</span>
        <span className={`block text-sm ${terang ? 'text-white/80' : 'text-abu-500'}`}>{sub}</span>
      </span>
    </span>
  )
}

/* ---------------- tombol ---------------- */
const VARIAN = {
  utama: 'bg-hijau text-white hover:bg-hijau-sedang disabled:bg-abu-300',
  aksen: 'bg-coklat-muda text-hijau-gelap hover:bg-coklat-pucat disabled:bg-abu-200',
  garis: 'border border-abu-300 bg-white text-abu-900 hover:border-hijau hover:bg-susu-50',
  lembut: 'bg-susu-50 text-hijau hover:bg-susu',
  bahaya: 'border border-st-tolak/40 bg-white text-st-tolak hover:bg-st-tolak-bg',
  hantu: 'text-hijau hover:bg-susu-50',
}

export const Tombol = forwardRef(function Tombol(
  { varian = 'utama', besar = false, penuh = false, className = '', as: Komponen = 'button', memuat = false, children, ...props },
  ref
) {
  return (
    <Komponen
      ref={ref}
      className={`inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-xl font-semibold transition-colors disabled:cursor-not-allowed focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-hijau ${
        besar ? 'min-h-12 px-6 text-base' : 'min-h-11 px-4 text-[0.95rem]'
      } ${penuh ? 'w-full' : ''} ${VARIAN[varian]} ${className}`}
      aria-busy={memuat || undefined}
      {...props}
    >
      {memuat && <span className="size-4 animate-spin rounded-full border-2 border-current border-t-transparent" aria-hidden="true" />}
      {children}
    </Komponen>
  )
})

/* ---------------- kolom isian ---------------- */
const KOLOM =
  'block w-full rounded-xl border border-abu-300 bg-white px-4 py-3 text-base text-abu-900 placeholder:text-abu-400 outline-none transition-[border-color,box-shadow] focus:border-hijau focus:shadow-[0_0_0_3px_rgba(31,61,48,.12)] aria-[invalid=true]:border-st-tolak'

export function Field({ label, wajib, galat, bantuan, children, className = '' }) {
  const id = useId()
  return (
    <div className={className}>
      {label && (
        <label htmlFor={id} className="mb-1.5 block text-sm font-semibold text-abu-900">
          {label}
          {wajib && <span className="ml-0.5 text-st-tolak">*</span>}
        </label>
      )}
      {typeof children === 'function' ? children({ id, invalid: Boolean(galat) }) : children}
      {galat ? (
        <p className="mt-1.5 text-sm text-st-tolak" role="alert">
          {galat}
        </p>
      ) : (
        bantuan && <p className="mt-1.5 text-sm text-abu-500">{bantuan}</p>
      )}
    </div>
  )
}

export const Input = forwardRef(function Input({ className = '', ...props }, ref) {
  return <input ref={ref} className={`${KOLOM} ${className}`} {...props} />
})

export const TextArea = forwardRef(function TextArea({ className = '', ...props }, ref) {
  return <textarea ref={ref} className={`${KOLOM} min-h-32 resize-y ${className}`} {...props} />
})

export const Pilihan = forwardRef(function Pilihan({ className = '', children, ...props }, ref) {
  return (
    <div className="relative">
      <select ref={ref} className={`${KOLOM} appearance-none pr-11 ${className}`} {...props}>
        {children}
      </select>
      <ChevronDown className="pointer-events-none absolute right-4 top-1/2 size-5 -translate-y-1/2 text-abu-500" aria-hidden="true" />
    </div>
  )
})

/* ---------------- lencana status & kategori ---------------- */
export const STATUS = {
  baru: { label: 'Baru', kelas: 'bg-st-baru-bg text-st-baru' },
  didisposisikan: { label: 'Didisposisikan', kelas: 'bg-st-disposisi-bg text-st-disposisi' },
  diproses: { label: 'Diproses', kelas: 'bg-st-proses-bg text-st-proses' },
  selesai: { label: 'Selesai', kelas: 'bg-st-selesai-bg text-st-selesai' },
  ditolak: { label: 'Ditolak', kelas: 'bg-st-tolak-bg text-st-tolak' },
  menunggu: { label: 'Menunggu Verifikasi', kelas: 'bg-st-tunggu-bg text-st-tunggu' },
  aktif: { label: 'Aktif', kelas: 'bg-st-selesai-bg text-st-selesai' },
}

export function LencanaStatus({ status, className = '' }) {
  const s = STATUS[status] ?? STATUS.baru
  return (
    <span className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-[0.82rem] font-semibold ${s.kelas} ${className}`}>
      <span className="size-1.5 rounded-full bg-current" aria-hidden="true" />
      {s.label}
    </span>
  )
}

export const KATEGORI = {
  kebersihan: { label: 'Kebersihan', Ikon: Leaf, kelas: 'bg-st-selesai-bg text-st-selesai', ket: 'Sampah, selokan, lingkungan kotor' },
  infrastruktur: { label: 'Infrastruktur', Ikon: Wrench, kelas: 'bg-coklat-50 text-coklat', ket: 'Jalan gang, lampu, saluran air' },
  keamanan: { label: 'Keamanan', Ikon: ShieldAlert, kelas: 'bg-st-tolak-bg text-st-tolak', ket: 'Ronda, parkir, orang mencurigakan' },
  sosial: { label: 'Sosial', Ikon: HeartHandshake, kelas: 'bg-st-disposisi-bg text-st-disposisi', ket: 'Kegiatan warga, kerukunan, bantuan' },
}

export function LencanaKategori({ kategori, className = '' }) {
  const k = KATEGORI[kategori] ?? KATEGORI.kebersihan
  return (
    <span className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg px-2 py-1 text-[0.82rem] font-semibold ${k.kelas} ${className}`}>
      <k.Ikon className="size-3.5" aria-hidden="true" />
      {k.label}
    </span>
  )
}

/* ---------------- kotak info ---------------- */
export function KotakInfo({ children, nada = 'abu', Ikon = Info, className = '' }) {
  const kelas = {
    abu: 'bg-abu-100 text-abu-700',
    coklat: 'bg-coklat-50 text-abu-700 [&_svg]:text-coklat',
    susu: 'bg-susu-50 text-abu-700 [&_svg]:text-hijau-sedang',
    bahaya: 'bg-st-tolak-bg text-st-tolak',
  }[nada]
  return (
    <div className={`flex gap-3 rounded-xl p-4 text-[0.95rem] leading-relaxed ${kelas} ${className}`}>
      <Ikon className="mt-0.5 size-5 shrink-0" aria-hidden="true" />
      <div className="min-w-0">{children}</div>
    </div>
  )
}

/* ---------------- lain-lain ---------------- */
/** Alamat publik foto profil (bucket "foto-profil"). */
export const urlFotoProfil = (path) => (path && supabase ? supabase.storage.from('foto-profil').getPublicUrl(path).data.publicUrl : null)

export function Avatar({ nama = '', foto, className = 'size-11 text-base' }) {
  const inisial = nama
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((s) => s[0]?.toUpperCase())
    .join('')
  const url = urlFotoProfil(foto)
  if (url)
    return <img src={url} alt="" className={`shrink-0 rounded-full bg-coklat-muda object-cover ${className}`} loading="lazy" />
  return (
    <span className={`grid shrink-0 place-items-center rounded-full bg-coklat-muda font-bold text-hijau-gelap ${className}`} aria-hidden="true">
      {inisial || 'W'}
    </span>
  )
}

export function Kartu({ className = '', children, ...props }) {
  return (
    <div className={`rounded-2xl border border-abu-200 bg-white ${className}`} {...props}>
      {children}
    </div>
  )
}

export const formatTanggal = (iso, jam = false) => {
  if (!iso) return '-'
  const d = new Date(iso)
  const tgl = d.toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })
  return jam ? `${tgl} · ${d.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }).replace(':', '.')}` : tgl
}

export const rtLabel = (rt) => (rt ? `RT ${String(rt).padStart(2, '0')}` : '-')

export const samarkanNik = (nik = '') => {
  const n = String(nik).replace(/\D/g, '')
  if (n.length < 8) return n
  return `${n.slice(0, 4)} ${n.slice(4, 8)} •••• ${n.slice(-4)}`
}
