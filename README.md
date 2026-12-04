# Kampung Hijau Sukoharjo RW 05

Website profil kampung beserta SIPEWA, aplikasi pengaduan warga untuk tingkat RT dan RW.
Tugas kelompok mata kuliah Manajemen Proyek Bisnis Digital, UNESA 2026. Kampung dan seluruh isinya fiktif.

Situs online: https://kampungsukoharjo.vercel.app

## Isi

- **Profil kampung**: beranda dengan video, nilai kampung, sejarah, angka kampung, peta RW, kabar kegiatan, pengurus, kontak darurat, dan formulir kerja sama.
- **SIPEWA** dengan tiga peran:
  - **Warga**: membuat pengaduan dengan foto (kamera atau galeri), memantau status, menerima notifikasi.
  - **Pengurus RT**: memverifikasi warga baru, menindaklanjuti pengaduan, mencatat laporan lisan.
  - **Pengurus RW**: dasbor, disposisi ke RT, menutup atau menolak pengaduan, rekap bulanan (cetak PDF), data warga.

## Teknologi

React, Vite, Tailwind CSS, React Router, GSAP, Lenis, Supabase (database, login, penyimpanan foto), Vercel.

## Menjalankan di komputer sendiri

```
npm install
cp .env.example .env.local
npm run dev
```

Isi `.env.local` dengan Project URL dan anon key dari Supabase. Cara menyiapkan database ada di [supabase/PANDUAN.md](supabase/PANDUAN.md).
