-- =====================================================================
-- SIPEWA · Pengurus RW dapat menghapus pengaduan yang sudah ditutup
-- Jalankan SEKALI: SQL Editor → New query → tempel semua → Run. Aman dijalankan ulang.
-- Hanya pengaduan berstatus "selesai" atau "ditolak" yang bisa dihapus, dan hanya oleh Pengurus RW aktif.
-- Riwayat, notifikasi, dan catatan foto ikut terhapus otomatis (on delete cascade).
-- =====================================================================

drop policy if exists "RW menghapus pengaduan yang sudah ditutup" on public.pengaduan;
create policy "RW menghapus pengaduan yang sudah ditutup" on public.pengaduan for delete
  using (public.aktif_saya() and public.peran_saya() = 'rw' and status in ('selesai', 'ditolak'));

-- berkas foto di penyimpanan juga boleh dihapus Pengurus RW
drop policy if exists "RW menghapus foto pengaduan" on storage.objects;
create policy "RW menghapus foto pengaduan" on storage.objects for delete to authenticated
  using (bucket_id = 'foto-pengaduan' and public.peran_saya() = 'rw' and public.aktif_saya());
