# Panduan menyambungkan SIPEWA ke Supabase (gratis)

Ikuti langkah di bawah sekali saja. Semuanya memakai paket **Free** Supabase (Rp0).

## Buat project
- Buka https://supabase.com, pilih **Start your project**, lalu masuk dengan akun GitHub atau email.
- Klik **New project**:
  - Name: `sipewa`
  - Database password: buat kata sandi yang kuat lalu simpan baik-baik (untuk kamu sendiri, tidak perlu dikirim ke siapa pun)
  - Region: **Southeast Asia (Singapore)** supaya cepat dari Surabaya
  - Plan: **Free**
- Tunggu sekitar 2 menit sampai project selesai dibuat.

## Matikan konfirmasi email
SIPEWA memakai **nama pengguna**, bukan email sungguhan, jadi email konfirmasi harus dimatikan.
- Menu kiri **Authentication** → **Sign In / Providers** (atau **Providers**) → **Email**.
- Sakelar utama **Enable Email provider** (paling atas) harus **MENYALA**. Tanpa ini tidak ada yang bisa daftar atau masuk.
- Yang dimatikan hanya **Confirm email**, lalu **Save**.
- Pastikan **Allow new users to sign up** tetap menyala.

## Pasang struktur database
- Menu kiri **SQL Editor** → **New query**.
- Buka file `supabase/schema.sql` di project ini, salin **seluruh** isinya, tempel ke editor, lalu klik **Run**.
- Jika muncul "Success. No rows returned", database sudah siap.
- Ulangi dengan file `supabase/pembaruan-dasbor.sql` (New query → tempel → **Run**). File ini menambahkan alur "RT melaporkan selesai → RW menutup" dan nama petugas di riwayat penanganan. Aman dijalankan ulang.
- Terakhir, jalankan `supabase/pembaruan-hapus.sql` dengan cara yang sama. File ini mengizinkan **hanya Pengurus RW** menghapus pengaduan yang sudah **Selesai** atau **Ditolak** (beserta foto, riwayat, dan notifikasinya).
- Jalankan juga `supabase/pembaruan-foto-profil.sql` untuk mengaktifkan foto profil semua akun.
- Setelah itu jalankan `supabase/pembaruan-keamanan.sql` supaya foto pengaduan hanya bisa dibuka oleh akun yang berhak.

## Ambil alamat & kunci publik
- Menu **Project Settings** → **API** (atau **Data API** dan **API Keys**).
- Salin **Project URL** (contoh `https://abcdefgh.supabase.co`).
- Salin kunci **anon / public** (teks panjang diawali `eyJ...`, atau `sb_publishable_...`).
- Salin file `.env.example` menjadi `.env.local`, lalu isi **dua nilai itu**. Keduanya memang dirancang untuk dipakai di browser; data tetap terlindungi oleh aturan keamanan (Row Level Security) di database.

> **Jangan** bagikan kunci **service_role / secret** kepada siapa pun dan jangan menaruhnya di kode. Kunci itu bisa membuka semua data.

## (Opsional) Isi akun demo untuk presentasi
Supaya bisa langsung mencoba peran Warga, Pengurus RT, dan Pengurus RW:
- Di halaman API tadi, salin kunci **service_role** (atau `sb_secret_...`).
- Buka file `.env.local` di folder project ini dan tambahkan sendiri dua baris:
  ```
  SUPABASE_SERVICE_ROLE_KEY=tempel-kunci-service-role-di-sini
  SIPEWA_SANDI_DEMO=buat-kata-sandi-akun-demo
  ```
- Buka terminal di folder project, lalu jalankan `node scripts/seed-sipewa.mjs`.

Skrip itu membuat akun berikut. Semua akun demo memakai kata sandi dari `SIPEWA_SANDI_DEMO`. Bagikan kata sandi itu hanya kepada anggota kelompok, jangan ditulis di file yang diunggah.

| Peran | Nama pengguna |
|---|---|
| Pengurus RW | `rw.bambang` |
| Pengurus RT 01 sampai RT 08 | `rt01.darmo`, `rt02.wahyuni`, `rt03.agus`, `rt04.slamet`, `rt05.ratna`, `rt06.yoga`, `rt07.hadi`, `rt08.kartini` |
| Warga RT 03 | `budi.santoso`, `sri.lestari` |
| Warga RT 06 | `yoga.prasetya` |
| Pendaftar menunggu verifikasi (RT 03) | `siti.rahmawati` |

Ditambah lima contoh pengaduan dengan status berbeda (Baru, Didisposisikan, Diproses, Selesai).

## Catatan paket Free
- Project Free **dijeda otomatis setelah 7 hari tidak dipakai**. Sebelum presentasi, buka dashboard Supabase dan klik **Restore** bila project sedang dijeda.
- Kapasitas: database 500 MB dan penyimpanan foto 1 GB, lebih dari cukup untuk satu RW.
