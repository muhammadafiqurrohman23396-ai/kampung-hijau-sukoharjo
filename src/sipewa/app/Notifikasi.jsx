import { useNavigate } from 'react-router'
import { BadgeCheck, CheckCircle2, Clock3, CornerUpRight, Inbox, MessageSquareText, UserPlus, XCircle } from 'lucide-react'
import { useAuth } from '../AuthProvider'
import { supabase } from '../../lib/supabase'
import { Kartu } from '../ui'
import { useMuat } from '../data'
import { Isi, KepalaHalaman, NAMA_PERAN, useKerangka } from './Kerangka'
import { GagalMuat, Kosong, Memuat } from './komponen'

/** Ikon notifikasi dibaca dari judulnya. */
const ikonNotif = (judul = '') => {
  const j = judul.toLowerCase()
  if (j.includes('tidak dapat') || j.includes('ditolak')) return [XCircle, 'bg-st-tolak-bg text-st-tolak']
  if (j.includes('akun') && j.includes('aktif')) return [BadgeCheck, 'bg-st-selesai-bg text-st-selesai']
  if (j.includes('pendaftaran')) return [UserPlus, 'bg-coklat-50 text-coklat']
  if (j.includes('selesai')) return [CheckCircle2, 'bg-st-selesai-bg text-st-selesai']
  if (j.includes('diproses') || j.includes('catatan')) return [Clock3, 'bg-st-proses-bg text-st-proses']
  if (j.includes('disposisi') || j.includes('diteruskan') || j.includes('dikembalikan')) return [CornerUpRight, 'bg-st-disposisi-bg text-st-disposisi']
  if (j.includes('baru') || j.includes('diterima')) return [Inbox, 'bg-st-baru-bg text-st-baru']
  return [MessageSquareText, 'bg-abu-100 text-abu-700']
}

const kelompok = (iso) => {
  const d = new Date(iso)
  const hari = new Date()
  hari.setHours(0, 0, 0, 0)
  const selisih = Math.round((hari - new Date(d.getFullYear(), d.getMonth(), d.getDate())) / 86400000)
  if (selisih <= 0) return 'Hari ini'
  if (selisih === 1) return 'Kemarin'
  if (selisih < 7) return 'Minggu ini'
  return d.toLocaleDateString('id-ID', { month: 'long', year: 'numeric' })
}

const jamAtauTanggal = (iso) => {
  const d = new Date(iso)
  return kelompok(iso) === 'Hari ini' || kelompok(iso) === 'Kemarin'
    ? d.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }).replace(':', '.')
    : d.toLocaleDateString('id-ID', { day: 'numeric', month: 'short' })
}

/** B6 · DB5 · Notifikasi (semua peran) */
export default function Notifikasi() {
  const { profil } = useAuth()
  const { segarkan } = useKerangka()
  const nav = useNavigate()
  const { data, galat, memuat, muat } = useMuat(
    (db) => db.from('notifikasi').select('*').eq('user_id', profil.id).order('created_at', { ascending: false }).limit(100),
    [profil.id]
  )
  const semua = data ?? []
  const belum = semua.filter((n) => !n.dibaca).length

  const tandaiSemua = async () => {
    await supabase.from('notifikasi').update({ dibaca: true }).eq('user_id', profil.id).eq('dibaca', false)
    await muat(true)
    segarkan()
  }
  const buka = async (n) => {
    if (!n.dibaca) {
      await supabase.from('notifikasi').update({ dibaca: true }).eq('id', n.id)
      segarkan()
    }
    if (n.pengaduan_id) nav(`/app/${profil.peran}/pengaduan/${n.pengaduan_id}`)
    else if (profil.peran === 'rt' && n.judul.toLowerCase().includes('pendaftaran')) nav('/app/rt/verifikasi')
    else muat(true)
  }

  const grup = []
  for (const n of semua) {
    const k = kelompok(n.created_at)
    if (grup.at(-1)?.k !== k) grup.push({ k, isi: [] })
    grup.at(-1).isi.push(n)
  }

  return (
    <>
      <KepalaHalaman
        jejak={`${NAMA_PERAN[profil.peran]} · Notifikasi`}
        judul="Notifikasi"
        aksi={belum > 0 && <button type="button" onClick={tandaiSemua} className="min-h-11 rounded-xl px-3 font-semibold text-hijau hover:bg-susu-50">Tandai semua dibaca</button>}
      />
      <Isi lebar="max-w-[880px]">
        <Kartu className="p-3 sm:p-5">
          {galat ? (
            <GagalMuat ulang={muat} />
          ) : memuat ? (
            <Memuat />
          ) : !semua.length ? (
            <Kosong judul="Belum ada notifikasi" isi="Kabar tentang pengaduan dan akun Anda akan muncul di sini." />
          ) : (
            grup.map((g) => (
              <section key={g.k} className="mb-3 last:mb-0">
                <h2 className="px-2 pb-2 pt-3 text-sm font-bold uppercase tracking-[0.08em] text-abu-500">{g.k}</h2>
                <ul className="grid gap-1.5">
                  {g.isi.map((n) => {
                    const [Ikon, kelas] = ikonNotif(n.judul)
                    return (
                      <li key={n.id}>
                        <button
                          type="button"
                          onClick={() => buka(n)}
                          className={`flex w-full items-start gap-3 rounded-2xl p-3 text-left transition-colors sm:p-4 ${n.dibaca ? 'hover:bg-abu-50' : 'bg-susu-50 hover:bg-susu'}`}
                        >
                          <span className={`grid size-11 shrink-0 place-items-center rounded-full ${kelas}`}>
                            <Ikon className="size-5" aria-hidden="true" />
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className={`block leading-snug text-abu-900 ${n.dibaca ? 'font-semibold' : 'font-bold'}`}>{n.judul}</span>
                            {n.isi && <span className="mt-0.5 block text-[0.95rem] leading-snug text-abu-500">{n.isi}</span>}
                          </span>
                          <span className="flex shrink-0 items-center gap-2 pt-0.5 text-sm text-abu-500">
                            {jamAtauTanggal(n.created_at)}
                            {!n.dibaca && <span className="size-2.5 rounded-full bg-hijau-sedang" aria-label="Belum dibaca" />}
                          </span>
                        </button>
                      </li>
                    )
                  })}
                </ul>
              </section>
            ))
          )}
        </Kartu>
      </Isi>
    </>
  )
}
