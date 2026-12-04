-- =====================================================================
-- SIPEWA · foto profil untuk semua akun (warga, RT, RW)
-- Jalankan SEKALI: SQL Editor → New query → tempel semua → Run. Aman dijalankan ulang.
-- =====================================================================

alter table public.profiles add column if not exists foto_profil text;

-- bucket publik khusus foto profil (maks 2 MB, sudah diperkecil di aplikasi menjadi 512 x 512 px)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('foto-profil', 'foto-profil', true, 2097152, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do nothing;

-- setiap akun hanya boleh mengunggah, mengganti, dan menghapus foto di foldernya sendiri
drop policy if exists "unggah foto profil sendiri" on storage.objects;
create policy "unggah foto profil sendiri" on storage.objects for insert to authenticated
  with check (bucket_id = 'foto-profil' and (storage.foldername(name))[1] = auth.uid()::text);

drop policy if exists "ganti foto profil sendiri" on storage.objects;
create policy "ganti foto profil sendiri" on storage.objects for update to authenticated
  using (bucket_id = 'foto-profil' and (storage.foldername(name))[1] = auth.uid()::text);

drop policy if exists "hapus foto profil sendiri" on storage.objects;
create policy "hapus foto profil sendiri" on storage.objects for delete to authenticated
  using (bucket_id = 'foto-profil' and (storage.foldername(name))[1] = auth.uid()::text);
