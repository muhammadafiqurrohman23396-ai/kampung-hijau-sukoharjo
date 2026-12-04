import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router'
import {
  Bell, ChevronLeft, ClipboardList, FileBarChart, Home, Inbox, LayoutGrid, LogOut, MessageSquareText, Plus,
  Search, ShieldCheck, User, Users, Database,
} from 'lucide-react'
import { useAuth } from '../AuthProvider'
import { supabase } from '../../lib/supabase'
import { Avatar, LogoMark, rtLabel } from '../ui'

/*
  Kerangka aplikasi SIPEWA untuk ketiga peran.
  Laptop: sidebar hijau tua di kiri (DB1). HP: navigasi bawah dengan tombol tengah menonjol (B1).
*/

const MENU = {
  warga: {
    judul: 'Menu warga',
    item: [
      { ke: '/app/warga', label: 'Beranda', Ikon: Home, akhir: true },
      { ke: '/app/warga/pengaduan', label: 'Pengaduan Saya', labelHp: 'Pengaduan', Ikon: ClipboardList },
      { ke: '/app/warga/buat', label: 'Buat Pengaduan', labelHp: 'Lapor', Ikon: Plus, tengah: true },
      { ke: '/app/warga/notifikasi', label: 'Notifikasi', Ikon: Bell, lencana: 'notif' },
      { ke: '/app/warga/profil', label: 'Profil', Ikon: User },
    ],
  },
  rt: {
    judul: 'Menu pengurus RT',
    item: [
      { ke: '/app/rt', label: 'Pengaduan Wilayah', labelHp: 'Wilayah', Ikon: Inbox, akhir: true, lencana: 'wilayah' },
      { ke: '/app/rt/verifikasi', label: 'Verifikasi Akun', labelHp: 'Verifikasi', Ikon: ShieldCheck, lencana: 'verifikasi' },
      { ke: '/app/rt/lisan', label: 'Input Pengaduan Lisan', labelHp: 'Lisan', Ikon: MessageSquareText, tengah: true },
      { ke: '/app/rt/notifikasi', label: 'Notifikasi', Ikon: Bell, lencana: 'notif' },
      { ke: '/app/rt/profil', label: 'Profil', Ikon: User },
    ],
  },
  rw: {
    judul: 'Menu pengurus RW',
    item: [
      { ke: '/app/rw', label: 'Dasbor', Ikon: LayoutGrid, akhir: true },
      { ke: '/app/rw/pengaduan', label: 'Pengaduan Masuk', labelHp: 'Pengaduan', Ikon: Inbox, lencana: 'masuk' },
      { ke: '/app/rw/rekap', label: 'Rekap Bulanan', labelHp: 'Rekap', Ikon: FileBarChart },
      { ke: '/app/rw/data', label: 'Data Warga & Pengurus', labelHp: 'Data', Ikon: Users },
      { ke: '/app/rw/notifikasi', label: 'Notifikasi', Ikon: Bell, lencana: 'notif', hanyaLaptop: true },
      { ke: '/app/rw/profil', label: 'Profil', Ikon: User },
    ],
  },
}

export const DAFTAR_CARI = { warga: '/app/warga/pengaduan', rt: '/app/rt', rw: '/app/rw/pengaduan' }
export const NAMA_PERAN = { warga: 'Warga', rt: 'Pengurus RT', rw: 'Pengurus RW' }

const KerangkaKonteks = createContext({ lencana: {}, segarkan: () => {}, perluPembaruan: false })
export const useKerangka = () => useContext(KerangkaKonteks)

/** Jumlah kecil di menu: notifikasi belum dibaca, pengaduan yang perlu ditangani, akun menunggu. */
function useLencana(profil) {
  const [lencana, setLencana] = useState({})
  const [perluPembaruan, setPerluPembaruan] = useState(false)

  const segarkan = useCallback(async () => {
    if (!profil) return
    const hitung = (q) => q.then((r) => r.count ?? 0)
    const head = { count: 'exact', head: true }
    const tugas = {
      notif: hitung(supabase.from('notifikasi').select('id', head).eq('user_id', profil.id).eq('dibaca', false)),
    }
    if (profil.peran === 'rt') {
      tugas.wilayah = hitung(supabase.from('pengaduan').select('id', head).eq('status', 'didisposisikan'))
      tugas.verifikasi = hitung(supabase.from('profiles').select('id', head).eq('peran', 'warga').eq('status', 'menunggu'))
    }
    if (profil.peran === 'rw') {
      tugas.masuk = supabase
        .from('pengaduan')
        .select('id', head)
        .or('status.eq.baru,and(status.eq.diproses,dilaporkan_selesai.not.is.null)')
        .then((r) => {
          // kolom dilaporkan_selesai belum ada = pembaruan-dasbor.sql belum dijalankan
          if (r.error?.code === '42703') setPerluPembaruan(true)
          return r.count ?? 0
        })
    }
    const kunci = Object.keys(tugas)
    const nilai = await Promise.all(Object.values(tugas))
    setLencana(Object.fromEntries(kunci.map((k, i) => [k, nilai[i]])))
  }, [profil])

  useEffect(() => {
    if (!profil) return
    supabase
      .from('pengaduan')
      .select('dilaporkan_selesai')
      .limit(1)
      .then((r) => setPerluPembaruan(r.error?.code === '42703'))
  }, [profil])

  return { lencana, segarkan, perluPembaruan }
}

function Lencana({ n, gelap }) {
  if (!n) return null
  return (
    <span
      className={`ml-auto grid h-6 min-w-6 place-items-center rounded-full px-1.5 text-[0.8rem] font-bold ${
        gelap ? 'bg-coklat-muda text-hijau-gelap' : 'bg-st-tolak text-white'
      }`}
    >
      {n > 99 ? '99+' : n}
    </span>
  )
}

function Sidebar({ menu, lencana, profil, keluar }) {
  return (
    <aside className="sipewa-gelap fixed inset-y-0 left-0 z-40 hidden w-[280px] flex-col bg-hijau text-white lg:flex print:hidden">
      <Link to="/" className="flex items-center gap-3 px-6 pb-7 pt-6" title="Ke website Kampung Hijau">
        <LogoMark terang className="h-11 w-9 shrink-0" />
        <span className="leading-tight">
          <span className="block text-lg font-bold">SIPEWA</span>
          <span className="block text-sm text-white/70">RW 05 · Kec. Sukoharjo</span>
        </span>
      </Link>
      <p className="px-6 pb-2 text-[0.78rem] font-bold uppercase tracking-[0.12em] text-coklat-muda">{menu.judul}</p>
      <nav className="flex-1 overflow-y-auto px-4" aria-label="Menu utama" data-lenis-prevent>
        <ul className="grid gap-1">
          {menu.item.map(({ ke, label, Ikon, akhir, lencana: l }) => (
            <li key={ke}>
              <NavLink
                to={ke}
                end={akhir}
                className={({ isActive }) =>
                  `flex min-h-12 items-center gap-3 rounded-xl px-3.5 text-[0.98rem] transition-colors ${
                    isActive ? 'bg-white/12 font-semibold text-white' : 'text-white/80 hover:bg-white/6 hover:text-white'
                  }`
                }
              >
                <Ikon className="size-5 shrink-0" aria-hidden="true" />
                {label}
                <Lencana n={lencana[l]} gelap />
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
      <div className="m-4 flex items-center gap-3 rounded-2xl bg-white/8 p-3">
        <Avatar nama={profil.nama} foto={profil.foto_profil} className="size-10 text-sm" />
        <div className="min-w-0 flex-1 leading-tight">
          <p className="truncate font-semibold">{profil.nama}</p>
          <p className="truncate text-sm text-white/70">
            {profil.peran === 'warga' ? `Warga · ${rtLabel(profil.rt)}` : profil.jabatan || NAMA_PERAN[profil.peran]}
          </p>
        </div>
        <button
          type="button"
          onClick={keluar}
          className="grid size-10 place-items-center rounded-lg text-white/80 hover:bg-white/10 hover:text-white"
          aria-label="Keluar dari akun"
          title="Keluar"
        >
          <LogOut className="size-5" />
        </button>
      </div>
    </aside>
  )
}

function NavBawah({ menu, lencana }) {
  const item = menu.item.filter((i) => !i.hanyaLaptop)
  return (
    <nav
      className="fixed inset-x-0 bottom-0 z-40 border-t border-abu-200 bg-white/97 pb-[env(safe-area-inset-bottom)] backdrop-blur lg:hidden print:hidden"
      aria-label="Menu utama"
    >
      <ul className="mx-auto grid max-w-lg" style={{ gridTemplateColumns: `repeat(${item.length}, minmax(0, 1fr))` }}>
        {item.map(({ ke, label, labelHp, Ikon, akhir, tengah, lencana: l }) => (
          <li key={ke}>
            <NavLink
              to={ke}
              end={akhir}
              className={({ isActive }) =>
                `relative flex min-h-[68px] flex-col items-center justify-end gap-1 pb-2.5 text-[0.82rem] leading-none ${
                  isActive ? 'font-bold text-hijau' : 'font-medium text-abu-500'
                }`
              }
            >
              {tengah ? (
                <span className="absolute -top-5 grid size-14 place-items-center rounded-2xl bg-hijau text-white shadow-[0_8px_20px_rgba(20,42,33,.28)]">
                  <Ikon className="size-7" strokeWidth={2.4} aria-hidden="true" />
                </span>
              ) : (
                <span className="relative">
                  <Ikon className="size-6" aria-hidden="true" />
                  {lencana[l] > 0 && (
                    <span className="absolute -right-2 -top-1.5 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-st-tolak px-1 text-[0.7rem] font-bold text-white">
                      {lencana[l] > 9 ? '9+' : lencana[l]}
                    </span>
                  )}
                </span>
              )}
              <span className="truncate">{labelHp ?? label}</span>
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  )
}

export default function Kerangka() {
  const { profil, keluar } = useAuth()
  const nav = useNavigate()
  const { pathname } = useLocation()
  const { lencana, segarkan, perluPembaruan } = useLencana(profil)
  const menu = MENU[profil.peran]

  useEffect(() => {
    segarkan()
    const t = setInterval(segarkan, 60000)
    return () => clearInterval(t)
  }, [segarkan, pathname])

  useEffect(() => {
    // halaman aplikasi selalu mulai dari atas
    window.scrollTo(0, 0)
  }, [pathname])

  const keluarAkun = async () => {
    await keluar()
    nav('/masuk', { replace: true })
  }

  return (
    <KerangkaKonteks.Provider value={{ lencana, segarkan, perluPembaruan, keluar: keluarAkun }}>
      <div className="sipewa-app min-h-svh bg-abu-50 text-abu-900 lg:pl-[280px] print:bg-white print:pl-0">
        <Sidebar menu={menu} lencana={lencana} profil={profil} keluar={keluarAkun} />
        <div className="pb-28 lg:pb-0 print:pb-0">
          {perluPembaruan && profil.peran === 'rw' && (
            <div className="border-b border-coklat-muda/50 bg-coklat-50 px-4 py-3 text-[0.95rem] text-coklat-tua lg:px-8">
              <Database className="mr-2 inline size-4 align-[-3px]" aria-hidden="true" />
              Satu pembaruan database belum dipasang. Jalankan file <b>supabase/pembaruan-dasbor.sql</b> di SQL Editor Supabase.
            </div>
          )}
          <Outlet />
        </div>
        <NavBawah menu={menu} lencana={lencana} />
      </div>
    </KerangkaKonteks.Provider>
  )
}

/** Kepala tiap halaman: jejak, judul, tombol aksi, kotak cari & lonceng notifikasi. */
export function KepalaHalaman({ jejak, judul, aksi, kembali, cari = true }) {
  const { profil } = useAuth()
  const { lencana } = useKerangka()
  const nav = useNavigate()
  const [q, setQ] = useState('')
  const kirimCari = (e) => {
    e.preventDefault()
    if (!q.trim()) return
    nav(`${DAFTAR_CARI[profil.peran]}?q=${encodeURIComponent(q.trim())}`)
    setQ('')
  }
  return (
    <header className="sticky top-0 z-30 border-b border-abu-200 bg-white/95 backdrop-blur print:hidden">
      <div className="flex min-h-16 items-center gap-3 px-4 py-2.5 lg:min-h-[76px] lg:px-8">
        {kembali && (
          <button
            type="button"
            onClick={() => (window.history.length > 1 ? nav(-1) : nav(kembali))}
            className="-ml-1 grid size-11 shrink-0 place-items-center rounded-xl text-abu-700 hover:bg-abu-100"
            aria-label="Kembali"
          >
            <ChevronLeft className="size-6" />
          </button>
        )}
        <div className="min-w-0 flex-1">
          {jejak && <p className="hidden truncate text-sm text-abu-500 sm:block">{jejak}</p>}
          <h1 className="truncate text-xl font-bold leading-tight text-abu-900 lg:text-[1.6rem]">{judul}</h1>
        </div>
        {aksi && <div className="hidden shrink-0 items-center gap-2 md:flex">{aksi}</div>}
        {cari && (
          <form onSubmit={kirimCari} className="relative hidden w-64 xl:block" role="search">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 size-[18px] -translate-y-1/2 text-abu-400" aria-hidden="true" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Cari nomor tiket atau judul"
              aria-label="Cari nomor tiket atau judul"
              className="h-11 w-full rounded-xl border border-abu-200 bg-abu-50 pl-10 pr-3 text-[0.95rem] outline-none placeholder:text-abu-400 focus:border-hijau focus:bg-white"
            />
          </form>
        )}
        <Link
          to={`/app/${profil.peran}/notifikasi`}
          className="relative grid size-11 shrink-0 place-items-center rounded-xl border border-abu-200 bg-white text-abu-700 hover:border-hijau"
          aria-label={`Notifikasi${lencana.notif ? `, ${lencana.notif} belum dibaca` : ''}`}
        >
          <Bell className="size-5" />
          {lencana.notif > 0 && <span className="absolute right-2.5 top-2.5 size-2.5 rounded-full bg-st-tolak ring-2 ring-white" />}
        </Link>
      </div>
      {aksi && <div className="flex flex-wrap gap-2 px-4 pb-3 md:hidden">{aksi}</div>}
    </header>
  )
}

/** Wadah isi halaman. */
export function Isi({ children, className = '', lebar = 'max-w-[1240px]' }) {
  return <main className={`mx-auto w-full px-4 py-5 lg:px-8 lg:py-8 ${lebar} ${className}`}>{children}</main>
}
