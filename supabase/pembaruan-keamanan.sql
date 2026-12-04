-- Pembaruan keamanan foto pengaduan.
-- Sebelumnya semua akun yang sudah masuk (termasuk pendaftar yang belum diverifikasi)
-- bisa membuka seluruh foto pengaduan. Sekarang foto hanya terbuka untuk:
--   pengunggahnya sendiri,
--   akun yang berhak melihat pengaduannya (pelapor, RT wilayahnya, RW),
--   Pengurus RW aktif (untuk membersihkan foto saat pengaduan dihapus).
-- Jalankan sekali di Supabase: SQL Editor > New query > tempel > Run. Aman dijalankan ulang.

drop policy if exists "pengguna masuk dapat melihat foto" on storage.objects;
drop policy if exists "lihat foto pengaduan sesuai hak" on storage.objects;

create policy "lihat foto pengaduan sesuai hak" on storage.objects for select to authenticated
  using (
    bucket_id = 'foto-pengaduan'
    and (
      (storage.foldername(name))[1] = auth.uid()::text
      or exists (select 1 from public.foto_pengaduan f where f.path = name)
      or (public.peran_saya() = 'rw' and public.aktif_saya())
    )
  );
