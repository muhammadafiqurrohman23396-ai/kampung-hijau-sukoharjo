import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router'
import { ChevronRight, ImageIcon, MapPin, X, CalendarDays, FileText, AlertTriangle, RotateCw } from 'lucide-react'
import { Kartu, LencanaKategori, LencanaStatus, formatTanggal, rtLabel } from '../ui'
import { BATAS_FOTO, kecilkanFoto, menungguTutup, namaPelapor, useUrlFoto } from '../data'
import { UbinSumberFoto, useSumberFoto } from './Kamera'

/* ---------------- lencana status pengaduan (termasuk "menunggu ditutup") ---------------- */
export function LencanaPengaduan({ p, className = '' }) {
  if (menungguTutup(p))
    return (
      <span className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full bg-susu-50 px-2.5 py-1 text-[0.82rem] font-semibold text-hijau-sedang ring-1 ring-inset ring-susu-tua ${className}`}>
        <span className="size-1.5 rounded-full bg-current" aria-hidden="true" />
        Menunggu ditutup
      </span>
    )
  return <LencanaStatus status={p.status} className={className} />
}

/* ---------------- modal ---------------- */
export function Modal({ buka, tutup, judul, children, lebar = 'max-w-lg' }) {
  const ref = useRef(null)
  const tutupRef = useRef(tutup)
  tutupRef.current = tutup
  useEffect(() => {
    if (!buka) return
    const esc = (e) => e.key === 'Escape' && tutupRef.current()
    document.addEventListener('keydown', esc)
    const lama = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    ref.current?.querySelector('input:not([type=radio]), textarea, select, button[data-fokus]')?.focus({ preventScroll: true })
    return () => {
      document.removeEventListener('keydown', esc)
      document.body.style.overflow = lama
    }
  }, [buka])
  if (!buka) return null
  return (
    <div className="fixed inset-0 z-[60] flex items-end justify-center bg-hijau-malam/50 p-0 sm:items-center sm:p-6" onMouseDown={(e) => e.target === e.currentTarget && tutup()}>
      <div
        ref={ref}
        role="dialog"
        aria-modal="true"
        aria-label={judul}
        data-lenis-prevent
        className={`max-h-[92svh] w-full overflow-y-auto rounded-t-3xl bg-white p-5 shadow-2xl sm:rounded-3xl sm:p-7 ${lebar}`}
      >
        <div className="mb-4 flex items-start gap-3">
          <h2 className="flex-1 text-xl font-bold text-abu-900">{judul}</h2>
          <button type="button" onClick={tutup} className="-mr-2 -mt-1 grid size-11 place-items-center rounded-xl text-abu-500 hover:bg-abu-100" aria-label="Tutup">
            <X className="size-5" />
          </button>
        </div>
        {children}
      </div>
    </div>
  )
}

/* ---------------- kartu angka ---------------- */
const NADA = {
  baru: 'bg-st-baru-bg text-st-baru',
  disposisi: 'bg-st-disposisi-bg text-st-disposisi',
  proses: 'bg-st-proses-bg text-st-proses',
  selesai: 'bg-st-selesai-bg text-st-selesai',
  tolak: 'bg-st-tolak-bg text-st-tolak',
  abu: 'bg-abu-100 text-abu-700',
  coklat: 'bg-coklat-50 text-coklat',
}

export function KartuAngka({ Ikon, label, nilai, ket, nada = 'abu', ke }) {
  const isi = (
    <>
      <div className="flex flex-col items-start gap-2.5 sm:flex-row sm:items-center sm:gap-3">
        <span className={`grid size-10 shrink-0 place-items-center rounded-xl ${NADA[nada]}`}>
          <Ikon className="size-5" aria-hidden="true" />
        </span>
        <span className="min-w-0 break-words text-[0.95rem] font-medium leading-snug text-abu-700 [hyphens:auto]" lang="id">{label}</span>
      </div>
      <p className="mt-3 text-[1.75rem] font-bold leading-none text-abu-900 sm:mt-4 sm:text-[2rem]">{nilai ?? '-'}</p>
      {ket && <p className="mt-2 text-sm text-abu-500">{ket}</p>}
    </>
  )
  const kelas = 'block rounded-2xl border border-abu-200 bg-white p-5'
  return ke ? (
    <Link to={ke} className={`${kelas} transition-colors hover:border-hijau`}>
      {isi}
    </Link>
  ) : (
    <div className={kelas}>{isi}</div>
  )
}

/* ---------------- tab penyaring ---------------- */
export function TabSaring({ pilihan, aktif, ubah, label = 'Saring' }) {
  return (
    <div className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden" role="tablist" aria-label={label}>
      {pilihan.map((o) => {
        const pilih = o.nilai === aktif
        return (
          <button
            key={o.nilai}
            type="button"
            role="tab"
            aria-selected={pilih}
            onClick={() => ubah(o.nilai)}
            className={`inline-flex min-h-11 shrink-0 items-center gap-2 rounded-full px-4 text-[0.95rem] font-semibold transition-colors ${
              pilih ? 'bg-hijau text-white' : 'border border-abu-200 bg-white text-abu-700 hover:border-hijau'
            }`}
          >
            {o.label}
            {o.jumlah != null && <span className={pilih ? 'text-coklat-muda' : 'text-abu-400'}>{o.jumlah}</span>}
          </button>
        )
      })}
    </div>
  )
}

/* ---------------- daftar pengaduan: tabel di laptop, kartu di HP ---------------- */
export function DaftarPengaduan({ daftar, ke, tampilPelapor = false, tampilRt = false, kolomWaktu, aksi }) {
  const waktu = kolomWaktu ?? { judul: 'Tanggal', isi: (p) => formatTanggal(p.created_at) }
  return (
    <>
      <div className="hidden overflow-x-auto md:block">
        <table className="w-full min-w-[760px] border-separate border-spacing-0 text-left">
          <thead>
            <tr className="text-sm text-abu-500">
              {['No. Tiket', tampilPelapor ? 'Judul dan Pelapor' : 'Judul dan Lokasi', 'Kategori', tampilRt && 'RT', waktu.judul, 'Status', '']
                .filter((x) => x !== false)
                .map((h, i, a) => (
                  <th
                    key={h || 'aksi'}
                    className={`whitespace-nowrap bg-abu-50 px-4 py-3 font-semibold ${i === 0 ? 'rounded-l-xl' : ''} ${i === a.length - 1 ? 'rounded-r-xl' : ''}`}
                  >
                    {h}
                  </th>
                ))}
            </tr>
          </thead>
          <tbody>
            {daftar.map((p) => (
              <tr key={p.id} className="group">
                <td className="whitespace-nowrap border-b border-abu-200 px-4 py-4 tabular-nums text-[0.95rem] font-medium text-abu-900">
                  <Link to={ke(p)} className="hover:underline">{p.nomor_tiket}</Link>
                </td>
                <td className="max-w-[340px] border-b border-abu-200 px-4 py-4">
                  <Link to={ke(p)} className="block truncate font-semibold text-abu-900 hover:text-hijau">{p.judul}</Link>
                  <p className="truncate text-sm text-abu-500">
                    {tampilPelapor ? `${namaPelapor(p)}${p.lisan ? ' · lisan via RT' : ''} · ${p.lokasi}` : p.lokasi}
                  </p>
                </td>
                <td className="border-b border-abu-200 px-4 py-4"><LencanaKategori kategori={p.kategori} /></td>
                {tampilRt && <td className="whitespace-nowrap border-b border-abu-200 px-4 py-4 text-abu-700">{rtLabel(p.rt)}</td>}
                <td className="whitespace-nowrap border-b border-abu-200 px-4 py-4 text-[0.95rem] text-abu-700">{waktu.isi(p)}</td>
                <td className="border-b border-abu-200 px-4 py-4"><LencanaPengaduan p={p} /></td>
                <td className="border-b border-abu-200 px-4 py-4 text-right">
                  {aksi ? aksi(p) : (
                    <Link to={ke(p)} className="inline-grid size-10 place-items-center rounded-lg text-abu-400 hover:bg-abu-100 hover:text-hijau" aria-label={`Buka ${p.nomor_tiket}`}>
                      <ChevronRight className="size-5" />
                    </Link>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <ul className="grid gap-3 md:hidden">
        {daftar.map((p) => (
          <li key={p.id}>
            <KartuPengaduan p={p} ke={ke(p)} tampilPelapor={tampilPelapor} tampilRt={tampilRt} aksi={aksi?.(p)} />
          </li>
        ))}
      </ul>
    </>
  )
}

export function KartuPengaduan({ p, ke, tampilPelapor, tampilRt, aksi }) {
  return (
    <div className="rounded-2xl border border-abu-200 bg-white p-4">
      <Link to={ke} className="block">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <LencanaKategori kategori={p.kategori} />
          <LencanaPengaduan p={p} />
        </div>
        <p className="mt-3 text-[1.05rem] font-bold leading-snug text-abu-900">{p.judul}</p>
        <p className="mt-2 flex items-start gap-2 text-[0.95rem] text-abu-500">
          <MapPin className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          <span className="min-w-0">
            {p.lokasi}
            {tampilRt && ` · ${rtLabel(p.rt)}`}
            {tampilPelapor && <span className="block text-abu-700">Pelapor: {namaPelapor(p)}{p.lisan ? ' (lisan)' : ''}</span>}
          </span>
        </p>
        <div className="mt-3 flex items-center justify-between border-t border-abu-200 pt-3 text-sm">
          <span className="tabular-nums font-medium text-abu-900">{p.nomor_tiket}</span>
          <span className="text-abu-500">{formatTanggal(p.created_at)}</span>
        </div>
      </Link>
      {aksi && <div className="mt-3 [&>*]:w-full">{aksi}</div>}
    </div>
  )
}

/* ---------------- foto ---------------- */
export function GaleriFoto({ foto, label = 'Foto dari pelapor', kosong = 'Pelapor tidak melampirkan foto', tinggi = 'aspect-[16/9]' }) {
  const url = useUrlFoto(foto)
  const [aktif, setAktif] = useState(0)
  const [besar, setBesar] = useState(false)
  if (!foto?.length)
    return (
      <div className={`grid ${tinggi} place-items-center rounded-2xl bg-gradient-to-br from-susu to-susu-tua/70 text-hijau-sedang`}>
        <div className="text-center">
          <ImageIcon className="mx-auto size-8" aria-hidden="true" />
          <p className="mt-2 text-[0.95rem]">{kosong}</p>
        </div>
      </div>
    )
  const f = foto[Math.min(aktif, foto.length - 1)]
  return (
    <div>
      <button type="button" onClick={() => setBesar(true)} className={`relative block w-full overflow-hidden rounded-2xl bg-abu-200 ${tinggi}`} aria-label="Perbesar foto">
        {url[f.path] ? (
          <img src={url[f.path]} alt={label} className="size-full object-cover" />
        ) : (
          <span className="absolute inset-0 animate-pulse bg-susu" />
        )}
        <span className="absolute bottom-3 left-3 rounded-full bg-hijau-malam/70 px-3 py-1 text-sm text-white">
          {label} · {Math.min(aktif, foto.length - 1) + 1}/{foto.length}
        </span>
      </button>
      {foto.length > 1 && (
        <div className="mt-3 flex gap-2">
          {foto.map((x, i) => (
            <button
              key={x.id ?? x.path}
              type="button"
              onClick={() => setAktif(i)}
              className={`size-16 overflow-hidden rounded-xl ring-2 ${i === aktif ? 'ring-hijau' : 'ring-transparent'}`}
              aria-label={`Lihat foto ${i + 1}`}
            >
              {url[x.path] && <img src={url[x.path]} alt="" className="size-full object-cover" />}
            </button>
          ))}
        </div>
      )}
      {besar && url[f.path] && (
        <div className="fixed inset-0 z-[70] grid place-items-center bg-black/85 p-4" onClick={() => setBesar(false)}>
          <img src={url[f.path]} alt={label} className="max-h-[88svh] max-w-full rounded-xl object-contain" />
          <button type="button" className="absolute right-4 top-4 grid size-12 place-items-center rounded-full bg-white/15 text-white" aria-label="Tutup foto">
            <X className="size-6" />
          </button>
        </div>
      )}
    </div>
  )
}

export function FotoKecil({ foto }) {
  const url = useUrlFoto(foto)
  if (!foto?.length) return null
  return (
    <div className="mt-2.5 flex flex-wrap gap-2">
      {foto.map((f) => (
        <a key={f.path} href={url[f.path]} target="_blank" rel="noreferrer" className="block h-20 w-28 overflow-hidden rounded-xl bg-abu-200">
          {url[f.path] && <img src={url[f.path]} alt="Foto hasil penanganan" className="size-full object-cover" />}
        </a>
      ))}
    </div>
  )
}

/** Pilih hingga 3 foto (JPG/PNG), dengan pratinjau dan hapus. */
export function PemilihFoto({ berkas, ubah }) {
  const [galat, setGalat] = useState('')
  const [proses, setProses] = useState(false)
  const pratinjau = useRef(new Map())
  const urlDari = (f) => {
    if (!pratinjau.current.has(f)) pratinjau.current.set(f, URL.createObjectURL(f))
    return pratinjau.current.get(f)
  }
  const sumber = useSumberFoto({ multiple: true, onFiles: (files) => tambah(files) })
  const tambah = async (pilih) => {
    setGalat('')
    if (berkas.length + pilih.length > BATAS_FOTO) setGalat(`Maksimal ${BATAS_FOTO} foto.`)
    setProses(true)
    const hasil = []
    for (const f of pilih.slice(0, BATAS_FOTO - berkas.length)) {
      try {
        hasil.push(await kecilkanFoto(f))
      } catch (err) {
        setGalat(`${f.name}: ${err.message}`)
      }
    }
    setProses(false)
    ubah([...berkas, ...hasil])
  }
  return (
    <div>
      <div className="flex flex-wrap gap-3">
        {berkas.map((f, i) => (
          <div key={i} className="relative size-24 overflow-hidden rounded-2xl bg-abu-200 sm:size-28">
            <img src={urlDari(f)} alt={`Foto ${i + 1}`} className="size-full object-cover" />
            <button
              type="button"
              onClick={() => ubah(berkas.filter((_, j) => j !== i))}
              className="absolute right-1.5 top-1.5 grid size-8 place-items-center rounded-full bg-hijau-malam/75 text-white"
              aria-label={`Hapus foto ${i + 1}`}
            >
              <X className="size-4" />
            </button>
          </div>
        ))}
        {proses && (
          <div className="grid size-24 place-items-center rounded-2xl bg-abu-100 text-hijau sm:size-28" role="status" aria-label="Menyiapkan foto">
            <RotateCw className="size-6 animate-spin" />
          </div>
        )}
        {berkas.length < BATAS_FOTO && !proses && <UbinSumberFoto bukaKamera={sumber.bukaKamera} bukaGaleri={sumber.bukaGaleri} />}
      </div>
      {sumber.elemen}
      <p className={`mt-2 text-sm ${galat ? 'text-st-tolak' : 'text-abu-500'}`} role={galat ? 'alert' : undefined}>
        {galat || 'JPG atau PNG, maksimal 5 MB per foto, hingga 3 foto. Foto besar diperkecil otomatis.'}
      </p>
    </div>
  )
}

/* ---------------- rincian pengaduan (kartu kiri halaman detail) ---------------- */
export function RincianPengaduan({ p, tampilPelapor = false, children }) {
  const fotoLaporan = (p.foto ?? []).filter((f) => f.jenis === 'laporan')
  return (
    <Kartu className="p-4 sm:p-6">
      <GaleriFoto foto={fotoLaporan} />
      <div className="mt-5 flex flex-wrap gap-2">
        <LencanaKategori kategori={p.kategori} />
        <LencanaPengaduan p={p} />
        {p.lisan && <span className="rounded-lg bg-coklat-50 px-2 py-1 text-[0.82rem] font-semibold text-coklat">Pengaduan lisan</span>}
      </div>
      <h2 className="mt-3 text-[1.4rem] font-bold leading-snug text-abu-900">{p.judul}</h2>
      <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-[0.95rem] text-abu-500">
        <li className="flex items-center gap-1.5"><FileText className="size-4" aria-hidden="true" /><span className="tabular-nums">{p.nomor_tiket}</span></li>
        <li className="flex items-center gap-1.5"><MapPin className="size-4" aria-hidden="true" />{p.lokasi} · {rtLabel(p.rt)}</li>
        <li className="flex items-center gap-1.5"><CalendarDays className="size-4" aria-hidden="true" />{formatTanggal(p.created_at, true)}</li>
      </ul>
      {tampilPelapor && (
        <dl className="mt-5 grid gap-3 border-t border-abu-200 pt-5 text-[0.95rem]">
          <Baris label="Pelapor" nilai={`${namaPelapor(p)}${p.pelapor?.alamat ? ` · ${p.pelapor.alamat}` : ''}`} />
          {p.pelapor?.telepon && <Baris label="Telepon" nilai={<a className="text-hijau underline" href={`tel:${p.pelapor.telepon}`}>{p.pelapor.telepon}</a>} />}
          {p.lisan && <Baris label="Kanal" nilai="Lisan melalui pengurus RT" />}
        </dl>
      )}
      <div className="mt-5 border-t border-abu-200 pt-5">
        <h3 className="font-bold text-abu-900">{tampilPelapor ? 'Uraian pelapor' : 'Uraian'}</h3>
        <p className="mt-2 whitespace-pre-line text-[1rem] leading-relaxed text-abu-700">{p.uraian}</p>
      </div>
      {children}
    </Kartu>
  )
}

export function Baris({ label, nilai }) {
  return (
    <div className="flex items-start justify-between gap-4">
      <dt className="text-abu-500">{label}</dt>
      <dd className="text-right font-semibold text-abu-900">{nilai}</dd>
    </div>
  )
}

/* ---------------- riwayat penanganan (lini masa) ---------------- */
const TITIK = {
  baru: 'bg-st-baru',
  didisposisikan: 'bg-st-disposisi',
  diproses: 'bg-st-proses',
  selesai: 'bg-st-selesai',
  ditolak: 'bg-st-tolak',
}

const pelakuCadangan = (r, p) =>
  ({ baru: 'Sistem', diproses: `Pengurus ${rtLabel(p.rt)}` }[r.status] ?? 'Pengurus RW 05')

export function RiwayatPenanganan({ p, riwayat }) {
  const fotoHasil = (p.foto ?? []).filter((f) => f.jenis === 'hasil')
  const urut = [...(riwayat ?? [])].sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
  const idLaporan = urut.find((r) => r.jenis === 'laporan')?.id ?? (p.status !== 'baru' ? urut.find((r) => r.status === 'diproses')?.id : null)
  const terbuka = !['selesai', 'ditolak'].includes(p.status)
  return (
    <Kartu className="p-5 sm:p-6">
      <h2 className="text-lg font-bold text-abu-900">Riwayat Penanganan</h2>
      <ol className="relative mt-5 grid gap-6 before:absolute before:bottom-2 before:left-[7px] before:top-2 before:w-0.5 before:bg-abu-200">
        {terbuka && (
          <li className="relative pl-8">
            <span className="absolute left-0 top-1 size-4 rounded-full border-2 border-abu-300 bg-white" aria-hidden="true" />
            <p className="text-[0.95rem] font-semibold text-abu-400">Selesai · menunggu</p>
            <p className="mt-1 text-[0.95rem] text-abu-400">
              {menungguTutup(p) ? 'Pengurus RW 05 sedang memeriksa laporan tindak lanjut RT.' : 'Pengaduan ditutup Pengurus RW setelah laporan tindak lanjut RT diperiksa.'}
            </p>
          </li>
        )}
        {urut.map((r) => (
          <li key={r.id} className="relative pl-8">
            <span className={`absolute left-0 top-1 size-4 rounded-full ring-4 ring-white ${TITIK[r.status]}`} aria-hidden="true" />
            <div className="flex flex-wrap items-center gap-2">
              {r.jenis === 'catatan' ? (
                <span className="rounded-full bg-abu-100 px-2.5 py-1 text-[0.82rem] font-semibold text-abu-700">Catatan</span>
              ) : r.jenis === 'laporan' ? (
                <span className="rounded-full bg-susu-50 px-2.5 py-1 text-[0.82rem] font-semibold text-hijau-sedang">Dilaporkan selesai</span>
              ) : (
                <LencanaStatus status={r.status} />
              )}
              <span className="text-sm text-abu-500">{formatTanggal(r.created_at, true)}</span>
            </div>
            <p className="mt-1.5 font-semibold text-abu-900">{r.oleh_label ?? pelakuCadangan(r, p)}</p>
            {r.catatan && <p className="mt-1 whitespace-pre-line text-[0.95rem] leading-relaxed text-abu-700">{r.catatan}</p>}
            {r.id === idLaporan && <FotoKecil foto={fotoHasil} />}
          </li>
        ))}
      </ol>
    </Kartu>
  )
}

/* ---------------- keadaan kosong, memuat, galat ---------------- */
export function IlustrasiKosong({ className = 'h-28 w-40' }) {
  // kotak surat kampung dengan daun: tidak ada pengaduan / data
  return (
    <svg viewBox="0 0 160 112" className={className} aria-hidden="true">
      <ellipse cx="80" cy="104" rx="58" ry="6" fill="var(--color-susu)" />
      <rect x="74" y="58" width="12" height="46" rx="3" fill="var(--color-coklat)" />
      <path d="M44 34a20 20 0 0 1 20-20h40a20 20 0 0 1 20 20v30H44Z" fill="var(--color-hijau)" />
      <path d="M44 34a20 20 0 0 1 40 0v30H44Z" fill="var(--color-hijau-sedang)" />
      <rect x="52" y="40" width="24" height="5" rx="2.5" fill="var(--color-coklat-muda)" />
      <path d="M118 22v-12h12l-3 4 3 4h-12" fill="var(--color-coklat-muda)" stroke="var(--color-coklat)" strokeWidth="1.5" strokeLinejoin="round" />
      <path d="M118 10v32" stroke="var(--color-coklat)" strokeWidth="2.5" strokeLinecap="round" />
      <path d="M30 100c-2-14 4-24 16-28-1 12-6 22-16 28Z" fill="var(--color-hijau-sedang)" />
      <path d="M30 100c-6-8-16-10-22-8 4 6 12 10 22 8Z" fill="var(--color-susu-tua)" />
      <path d="M132 100c1-10 8-17 18-18-2 9-8 15-18 18Z" fill="var(--color-susu-tua)" />
    </svg>
  )
}

export function Kosong({ judul, isi, aksi }) {
  return (
    <div className="grid place-items-center px-4 py-12 text-center">
      <IlustrasiKosong />
      <p className="mt-4 text-lg font-bold text-abu-900">{judul}</p>
      {isi && <p className="mt-1 max-w-sm text-[0.95rem] text-abu-500">{isi}</p>}
      {aksi && <div className="mt-5">{aksi}</div>}
    </div>
  )
}

export function Memuat({ baris = 4 }) {
  return (
    <div className="grid gap-3" role="status" aria-label="Memuat data">
      {Array.from({ length: baris }, (_, i) => (
        <div key={i} className="h-20 animate-pulse rounded-2xl bg-abu-100" />
      ))}
    </div>
  )
}

export function GagalMuat({ ulang }) {
  return (
    <div className="flex flex-wrap items-center gap-3 rounded-2xl bg-st-tolak-bg p-4 text-st-tolak">
      <AlertTriangle className="size-5 shrink-0" aria-hidden="true" />
      <p className="flex-1">Data belum dapat dimuat. Periksa koneksi internet.</p>
      <button type="button" onClick={() => ulang()} className="min-h-11 rounded-xl bg-white px-4 font-semibold">Coba lagi</button>
    </div>
  )
}

/* ---------------- pilihan radio berbentuk kartu ---------------- */
export function OpsiKartu({ nama, nilai, terpilih, ubah, judul, isi, kanan }) {
  const pilih = terpilih === nilai
  return (
    <label
      className={`flex cursor-pointer items-center gap-3 rounded-xl border p-4 transition-colors ${
        pilih ? 'border-hijau bg-susu-50 ring-1 ring-hijau' : 'border-abu-200 bg-white hover:border-abu-400'
      }`}
    >
      <input type="radio" name={nama} value={nilai} checked={pilih} onChange={() => ubah(nilai)} className="size-5 shrink-0 accent-[var(--color-hijau)]" />
      <span className="min-w-0 flex-1">
        <span className="block font-semibold text-abu-900">{judul}</span>
        {isi && <span className="block text-sm text-abu-500">{isi}</span>}
      </span>
      {kanan}
    </label>
  )
}
