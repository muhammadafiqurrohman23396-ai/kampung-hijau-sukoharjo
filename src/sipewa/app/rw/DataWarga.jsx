import { useState } from 'react'
import { Pencil, Search } from 'lucide-react'
import { useAuth, pesanGalat } from '../../AuthProvider'
import { supabase } from '../../../lib/supabase'
import { Avatar, Field, Input, Kartu, KotakInfo, LencanaStatus, Pilihan, Tombol, rtLabel } from '../../ui'
import { useMuat } from '../../data'
import { Isi, KepalaHalaman } from '../Kerangka'
import { GagalMuat, Kosong, Memuat, Modal, TabSaring } from '../komponen'

const RT = [1, 2, 3, 4, 5, 6, 7, 8]
export const samarkanTelepon = (t) => {
  const n = String(t ?? '').replace(/\D/g, '')
  return n.length < 8 ? n || '-' : `${n.slice(0, 4)} •••• ${n.slice(-4)}`
}
const PERAN = { warga: 'Warga', rt: 'Pengurus RT', rw: 'Pengurus RW' }

function FormUbah({ orang, selesai, batal }) {
  const { profil } = useAuth()
  const [d, setD] = useState({
    nama: orang.nama ?? '',
    alamat: orang.alamat ?? '',
    telepon: orang.telepon ?? '',
    rt: orang.rt ? String(orang.rt) : '',
    status: orang.status,
    peran: orang.peran,
    jabatan: orang.jabatan ?? '',
  })
  const [kirim, setKirim] = useState(false)
  const [galat, setGalat] = useState('')
  const set = (k) => (e) => setD((x) => ({ ...x, [k]: e.target.value }))
  const diriSendiri = orang.id === profil.id

  const simpan = async (e) => {
    e.preventDefault()
    if (d.nama.trim().length < 3) return setGalat('Nama minimal 3 huruf.')
    if (d.peran !== 'rw' && !d.rt) return setGalat('Pilih RT.')
    setKirim(true)
    const isi = {
      nama: d.nama.trim(),
      alamat: d.alamat.trim() || null,
      telepon: d.telepon.trim() || null,
      rt: d.rt ? Number(d.rt) : null,
      status: d.status,
      peran: d.peran,
      jabatan: d.peran === 'warga' ? null : d.jabatan.trim() || (d.peran === 'rt' ? `Ketua ${rtLabel(d.rt)}` : 'Pengurus RW 05'),
    }
    if (d.status !== 'ditolak') isi.alasan_tolak = null
    const { error } = await supabase.from('profiles').update(isi).eq('id', orang.id)
    setKirim(false)
    if (error) return setGalat(pesanGalat(error))
    selesai()
  }

  return (
    <form onSubmit={simpan} className="grid gap-4">
      <p className="text-sm text-abu-500">Nama pengguna: <b className="text-abu-700">@{orang.username}</b></p>
      <Field label="Nama lengkap" wajib>{({ id }) => <Input id={id} value={d.nama} onChange={set('nama')} />}</Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Alamat">{({ id }) => <Input id={id} value={d.alamat} onChange={set('alamat')} />}</Field>
        <Field label="Telepon">{({ id }) => <Input id={id} value={d.telepon} onChange={set('telepon')} inputMode="tel" />}</Field>
        <Field label="RT">
          {({ id }) => (
            <Pilihan id={id} value={d.rt} onChange={set('rt')}>
              <option value="">Tidak ada (pengurus RW)</option>
              {RT.map((n) => <option key={n} value={n}>{rtLabel(n)}</option>)}
            </Pilihan>
          )}
        </Field>
        <Field label="Status akun">
          {({ id }) => (
            <Pilihan id={id} value={d.status} onChange={set('status')} disabled={diriSendiri}>
              <option value="aktif">Aktif</option>
              <option value="menunggu">Menunggu verifikasi</option>
              <option value="ditolak">Ditolak / dinonaktifkan</option>
            </Pilihan>
          )}
        </Field>
        <Field label="Peran" bantuan={diriSendiri ? 'Peran akun sendiri tidak dapat diubah.' : 'Jadikan Pengurus RT bila ketua RT berganti.'}>
          {({ id }) => (
            <Pilihan id={id} value={d.peran} onChange={set('peran')} disabled={diriSendiri}>
              {Object.entries(PERAN).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
            </Pilihan>
          )}
        </Field>
        {d.peran !== 'warga' && (
          <Field label="Jabatan">{({ id }) => <Input id={id} value={d.jabatan} onChange={set('jabatan')} placeholder={d.peran === 'rt' ? 'Ketua RT 03' : 'Sekretaris RW 05'} />}</Field>
        )}
      </div>
      {galat && <KotakInfo nada="bahaya">{galat}</KotakInfo>}
      <div className="grid grid-cols-2 gap-3">
        <Tombol type="button" varian="garis" onClick={batal}>Batal</Tombol>
        <Tombol type="submit" memuat={kirim} disabled={kirim}>Simpan</Tombol>
      </div>
    </form>
  )
}

/** D5 · DD4 · Data warga & pengurus */
export default function DataWarga() {
  const { profil } = useAuth()
  const [tab, setTab] = useState('warga')
  const [rt, setRt] = useState('')
  const [q, setQ] = useState('')
  const [ubah, setUbah] = useState(null)
  const { data, galat, memuat, muat } = useMuat((db) => db.from('profiles').select('*').order('rt').order('nama'), [])
  const semua = data ?? []
  const warga = semua.filter((o) => o.peran === 'warga')
  const pengurus = semua.filter((o) => o.peran !== 'warga')
  const tampil = (tab === 'warga' ? warga : pengurus)
    .filter((o) => !rt || o.rt === Number(rt))
    .filter((o) => !q || [o.nama, o.alamat, o.username].some((x) => x?.toLowerCase().includes(q.toLowerCase())))

  return (
    <>
      <KepalaHalaman jejak={`${profil.jabatan || 'Pengurus RW 05'} · Kelola Data`} judul="Data Warga & Pengurus" />
      <Isi>
        <Kartu className="p-4 sm:p-6">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <TabSaring
              pilihan={[
                { nilai: 'warga', label: 'Warga', jumlah: warga.length },
                { nilai: 'pengurus', label: 'Pengurus', jumlah: pengurus.length },
              ]}
              aktif={tab}
              ubah={setTab}
            />
            <label className="relative block lg:w-72">
              <span className="sr-only">Cari nama atau alamat</span>
              <Search className="pointer-events-none absolute left-3.5 top-1/2 size-[18px] -translate-y-1/2 text-abu-400" aria-hidden="true" />
              <input
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Cari nama atau alamat"
                className="h-11 w-full rounded-xl border border-abu-200 bg-abu-50 pl-10 pr-3 outline-none placeholder:text-abu-400 focus:border-hijau focus:bg-white"
              />
            </label>
          </div>
          <div className="mb-5 mt-3">
            <TabSaring label="Saring RT" pilihan={[{ nilai: '', label: 'Semua RT' }, ...RT.map((n) => ({ nilai: String(n), label: rtLabel(n) }))]} aktif={rt} ubah={setRt} />
          </div>

          {galat ? (
            <GagalMuat ulang={muat} />
          ) : memuat ? (
            <Memuat />
          ) : !tampil.length ? (
            <Kosong judul="Tidak ada data" isi="Coba pilih RT lain atau hapus pencarian." />
          ) : (
            <>
              <div className="hidden overflow-x-auto md:block">
                <table className="w-full min-w-[720px] border-separate border-spacing-0 text-left">
                  <thead>
                    <tr className="text-sm text-abu-500">
                      {['Nama', 'RT', 'Alamat', 'Telepon', tab === 'warga' ? 'Status akun' : 'Jabatan', ''].map((h, i, a) => (
                        <th key={h || 'aksi'} className={`whitespace-nowrap bg-abu-50 px-4 py-3 font-semibold ${i === 0 ? 'rounded-l-xl' : ''} ${i === a.length - 1 ? 'rounded-r-xl' : ''}`}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {tampil.map((o) => (
                      <tr key={o.id}>
                        <td className="border-b border-abu-200 px-4 py-3">
                          <span className="flex items-center gap-3">
                            <Avatar nama={o.nama} foto={o.foto_profil} className="size-9 text-sm" />
                            <span>
                              <span className="block font-semibold text-abu-900">{o.nama}</span>
                              <span className="block text-sm text-abu-500">@{o.username}</span>
                            </span>
                          </span>
                        </td>
                        <td className="border-b border-abu-200 px-4 py-3 text-abu-700">{o.rt ? rtLabel(o.rt) : 'RW 05'}</td>
                        <td className="border-b border-abu-200 px-4 py-3 text-abu-700">{o.alamat || '-'}</td>
                        <td className="border-b border-abu-200 px-4 py-3 tabular-nums text-[0.95rem] text-abu-700">{samarkanTelepon(o.telepon)}</td>
                        <td className="border-b border-abu-200 px-4 py-3">
                          {tab === 'warga' ? <LencanaStatus status={o.status} /> : <span className="text-abu-700">{o.jabatan || PERAN[o.peran]}</span>}
                        </td>
                        <td className="border-b border-abu-200 px-4 py-3 text-right">
                          <button type="button" onClick={() => setUbah(o)} className="inline-grid size-10 place-items-center rounded-lg border border-abu-200 text-abu-700 hover:border-hijau hover:text-hijau" aria-label={`Ubah data ${o.nama}`}>
                            <Pencil className="size-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <ul className="grid gap-3 md:hidden">
                {tampil.map((o) => (
                  <li key={o.id} className="flex items-center gap-3 rounded-2xl border border-abu-200 p-4">
                    <Avatar nama={o.nama} foto={o.foto_profil} className="size-11 text-sm" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-semibold text-abu-900">{o.nama}</p>
                      <p className="truncate text-sm text-abu-500">{o.rt ? rtLabel(o.rt) : 'RW 05'} · {tab === 'warga' ? o.alamat : o.jabatan || PERAN[o.peran]}</p>
                      {tab === 'warga' && <LencanaStatus status={o.status} className="mt-1.5" />}
                    </div>
                    <button type="button" onClick={() => setUbah(o)} className="grid size-11 shrink-0 place-items-center rounded-xl border border-abu-200 text-abu-700" aria-label={`Ubah data ${o.nama}`}>
                      <Pencil className="size-4" />
                    </button>
                  </li>
                ))}
              </ul>
            </>
          )}
          <KotakInfo className="mt-5">
            Warga mendaftar sendiri lewat halaman Daftar lalu diverifikasi pengurus RT-nya. Warga tanpa HP tetap bisa melapor secara lisan melalui pengurus RT.
          </KotakInfo>
        </Kartu>
      </Isi>

      <Modal buka={Boolean(ubah)} tutup={() => setUbah(null)} judul="Ubah data" lebar="max-w-xl">
        {ubah && (
          <FormUbah
            key={ubah.id}
            orang={ubah}
            batal={() => setUbah(null)}
            selesai={async () => {
              setUbah(null)
              await muat(true)
            }}
          />
        )}
      </Modal>
    </>
  )
}
