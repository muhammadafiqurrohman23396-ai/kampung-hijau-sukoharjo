// Mengisi akun & data demo SIPEWA ke Supabase.
// Butuh SUPABASE_SERVICE_ROLE_KEY di .env.local (rahasia: jangan dibagikan & jangan diunggah ke GitHub).
// Jalankan: node scripts/seed-sipewa.mjs
import { readFileSync } from 'node:fs'
import { createClient } from '@supabase/supabase-js'

const env = Object.fromEntries(
  readFileSync(new URL('../.env.local', import.meta.url), 'utf8')
    .split(/\r?\n/)
    .filter((l) => l.includes('=') && !l.trim().startsWith('#'))
    .map((l) => [l.slice(0, l.indexOf('=')).trim(), l.slice(l.indexOf('=') + 1).trim()])
)
const url = env.VITE_SUPABASE_URL
const kunciServis = env.SUPABASE_SERVICE_ROLE_KEY
if (!url || !kunciServis) {
  console.error('Isi VITE_SUPABASE_URL dan SUPABASE_SERVICE_ROLE_KEY di .env.local terlebih dahulu.')
  process.exit(1)
}
// kata sandi semua akun demo, diambil dari SIPEWA_SANDI_DEMO di .env.local (tidak ditulis di kode)
const SANDI = env.SIPEWA_SANDI_DEMO
if (!SANDI || SANDI.length < 8) {
  console.error('Tambahkan SIPEWA_SANDI_DEMO=... (minimal 8 karakter) di .env.local terlebih dahulu.')
  process.exit(1)
}

const db = createClient(url, kunciServis, { auth: { persistSession: false } })
const email = (u) => `${u}@akun.sipewa.id`

const AKUN = [
  { username: 'rw.bambang', nama: 'H. Bambang Suryanto', peran: 'rw', jabatan: 'Ketua RW 05', rt: null, telepon: '081200000500' },
  { username: 'rt01.darmo', nama: 'Bapak Darmo Sutrisno', peran: 'rt', jabatan: 'Ketua RT 01', rt: 1 },
  { username: 'rt02.wahyuni', nama: 'Ibu Wahyuni', peran: 'rt', jabatan: 'Ketua RT 02', rt: 2 },
  { username: 'rt03.agus', nama: 'Bapak Agus Prasetyo', peran: 'rt', jabatan: 'Ketua RT 03', rt: 3 },
  { username: 'rt04.slamet', nama: 'Bapak Slamet Riyadi', peran: 'rt', jabatan: 'Ketua RT 04', rt: 4 },
  { username: 'rt05.ratna', nama: 'Ibu Ratna Dewi', peran: 'rt', jabatan: 'Ketua RT 05', rt: 5 },
  { username: 'rt06.yoga', nama: 'Bapak Yoga Pratama', peran: 'rt', jabatan: 'Ketua RT 06', rt: 6 },
  { username: 'rt07.hadi', nama: 'Bapak Hadi Santoso', peran: 'rt', jabatan: 'Ketua RT 07', rt: 7 },
  { username: 'rt08.kartini', nama: 'Ibu Kartini Lestari', peran: 'rt', jabatan: 'Ketua RT 08', rt: 8 },
  { username: 'budi.santoso', nama: 'Budi Santoso', peran: 'warga', rt: 3, alamat: 'Gg. Melati II No. 14', nik: '3578014501900007', telepon: '081234567788' },
  { username: 'sri.lestari', nama: 'Sri Lestari', peran: 'warga', rt: 3, alamat: 'Gg. Melati II No. 8', nik: '3578014502880011', telepon: '081398760021' },
  { username: 'yoga.prasetya', nama: 'Yoga Prasetya', peran: 'warga', rt: 6, alamat: 'Gg. Kenanga I No. 3', nik: '3578014603990004', telepon: '085711223344' },
  // contoh pendaftar yang masih menunggu verifikasi RT 03
  { username: 'siti.rahmawati', nama: 'Siti Rahmawati', peran: 'warga', rt: 3, alamat: 'Gg. Melati II No. 21', nik: '3578014505920007', telepon: '081234567788', status: 'menunggu' },
]

async function buatAkun(a) {
  const { data: ada } = await db.from('profiles').select('id').eq('username', a.username).maybeSingle()
  let id = ada?.id
  if (!id) {
    const { data, error } = await db.auth.admin.createUser({
      email: email(a.username),
      password: SANDI,
      email_confirm: true,
      user_metadata: { username: a.username, nama: a.nama, nik: a.nik ?? null, alamat: a.alamat ?? null, rt: a.rt ? String(a.rt) : '', telepon: a.telepon ?? null },
    })
    if (error) throw new Error(`${a.username}: ${error.message}`)
    id = data.user.id
  }
  const { error } = await db
    .from('profiles')
    .update({ peran: a.peran, jabatan: a.jabatan ?? null, rt: a.rt, status: a.status ?? 'aktif' })
    .eq('id', id)
  if (error) throw new Error(`${a.username}: ${error.message}`)
  console.log(`  akun ${a.username} (${a.peran})`)
  return id
}

const id = {}
console.log('Membuat akun demo...')
for (const a of AKUN) id[a.username] = await buatAkun(a)

const { count } = await db.from('pengaduan').select('id', { count: 'exact', head: true })
if (count > 0) {
  console.log(`Pengaduan sudah ada (${count}), contoh pengaduan tidak ditambahkan lagi.`)
  process.exit(0)
}

console.log('Membuat contoh pengaduan...')
const rw = id['rw.bambang']
const rt3 = id['rt03.agus']
const CONTOH = [
  { pelapor: 'budi.santoso', rt: 3, kategori: 'kebersihan', judul: 'Sampah belum diangkut 3 hari', uraian: 'Tumpukan sampah di depan No. 14 belum diangkut sejak Senin, mulai berbau dan dikerumuni lalat.', lokasi: 'Gg. Melati II depan No. 14', alur: [['didisposisikan', rw, 'Mohon RT 03 koordinasi dengan petugas gerobak sampah.'], ['diproses', rt3, 'Petugas gerobak dijadwalkan datang Kamis pagi.']] },
  { pelapor: 'budi.santoso', rt: 3, kategori: 'keamanan', judul: 'Kendaraan parkir menutup akses gang', uraian: 'Mobil sering parkir di mulut gang sampai malam, motor dan gerobak sulit lewat.', lokasi: 'Mulut Gg. Melati II', alur: [['didisposisikan', rw, 'RT 03 mohon menegur pemilik kendaraan.']] },
  { pelapor: 'budi.santoso', rt: 3, kategori: 'infrastruktur', judul: 'Lampu penerangan jalan padam', uraian: 'Lampu jalan di ujung timur gang mati sejak seminggu, gang gelap saat malam.', lokasi: 'Gg. Melati II ujung timur', alur: [['didisposisikan', rw, null], ['diproses', rt3, 'Bola lampu sudah diganti swadaya warga.'], ['selesai', rw, 'Sudah dicek, lampu menyala. Terima kasih.']] },
  { pelapor: 'sri.lestari', rt: 3, kategori: 'infrastruktur', judul: 'Saluran air tersumbat setelah hujan', uraian: 'Air menggenang setinggi mata kaki setiap hujan karena saluran tersumbat sampah plastik.', lokasi: 'Gg. Melati II No. 8', alur: [] },
  { pelapor: 'yoga.prasetya', rt: 6, kategori: 'sosial', judul: 'Usulan jadwal kerja bakti bulanan', uraian: 'Mohon dibuat jadwal kerja bakti tetap tiap Minggu pertama agar warga bisa menyesuaikan.', lokasi: 'Gg. Kenanga I', alur: [] },
]

for (const c of CONTOH) {
  const { data: p, error } = await db
    .from('pengaduan')
    .insert({ pelapor_id: id[c.pelapor], rt: c.rt, kategori: c.kategori, judul: c.judul, uraian: c.uraian, lokasi: c.lokasi, diubah_oleh: id[c.pelapor] })
    .select('id, nomor_tiket')
    .single()
  if (error) throw new Error(`${c.judul}: ${error.message}`)
  for (const [i, [status, oleh, catatan]] of c.alur.entries()) {
    const ubah = { status, catatan_terakhir: catatan, diubah_oleh: oleh }
    // langkah "diproses" sebelum "selesai" = RT melaporkan selesai ditangani
    if (status === 'diproses' && c.alur[i + 1]?.[0] === 'selesai') ubah.dilaporkan_selesai = new Date().toISOString()
    const { error: e2 } = await db.from('pengaduan').update(ubah).eq('id', p.id)
    if (e2) throw new Error(`${c.judul}: ${e2.message}`)
  }
  console.log(`  ${p.nomor_tiket} ${c.judul}`)
}
console.log('Selesai.')
