-- =====================================================================
-- SIPEWA · pembaruan untuk dasbor Warga, RT, dan RW
-- Jalankan SEKALI setelah schema.sql: SQL Editor → New query → tempel semua → Run.
-- Aman dijalankan ulang.
-- =====================================================================

-- kapan pengurus RT melaporkan pengaduan selesai ditangani (menunggu ditutup RW)
alter table public.pengaduan add column if not exists dilaporkan_selesai timestamptz;

-- riwayat menyimpan nama pelaku supaya warga bisa melihat siapa yang menangani
alter table public.riwayat_status add column if not exists oleh_label text;
alter table public.riwayat_status add column if not exists jenis text not null default 'status';

-- label pelaku: "Pengurus RT 03 · Hendra Wijaya", "Ketua RW 05 · Bambang", dst.
create or replace function public.label_pelaku(uid uuid) returns text
language sql stable security definer set search_path = public as $$
  select case p.peran
           when 'rw' then coalesce(p.jabatan, 'Pengurus RW 05')
           when 'rt' then 'Pengurus RT ' || lpad(p.rt::text, 2, '0')
           else 'Warga'
         end || ' · ' || p.nama
    from public.profiles p where p.id = uid
$$;

-- pengurus RT hanya boleh mengubah status, catatan, dan laporan selesai
create or replace function public.tandai_pengaduan_diubah() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is not null and public.peran_saya() = 'rt' then
    new.rt := old.rt;
    new.pelapor_id := old.pelapor_id;
    new.kategori := old.kategori;
    new.judul := old.judul;
    new.uraian := old.uraian;
    new.lokasi := old.lokasi;
  end if;
  new.updated_at := now();
  new.diubah_oleh := coalesce(auth.uid(), new.diubah_oleh);
  return new;
end $$;

-- riwayat + notifikasi otomatis (menggantikan versi di schema.sql)
create or replace function public.catat_riwayat_dan_kabari() returns trigger
language plpgsql security definer set search_path = public as $$
declare
  label text;
  pelaku text := coalesce(public.label_pelaku(new.diubah_oleh), 'Sistem');
  rt_teks text := 'RT ' || lpad(new.rt::text, 2, '0');
  ganti_status boolean := tg_op = 'INSERT' or new.status is distinct from old.status;
  lapor_baru boolean := tg_op = 'UPDATE' and old.dilaporkan_selesai is null and new.dilaporkan_selesai is not null;
  catatan_baru boolean := tg_op = 'UPDATE' and new.catatan_terakhir is not null
                          and new.catatan_terakhir is distinct from old.catatan_terakhir;
begin
  -- pengaduan baru
  if tg_op = 'INSERT' then
    insert into public.riwayat_status (pengaduan_id, status, catatan, oleh, oleh_label, jenis)
    values (
      new.id, new.status,
      case when new.lisan
        then 'Pengaduan lisan dicatat oleh ' || pelaku || '. Nomor tiket ' || new.nomor_tiket || '.'
        else 'Pengaduan diterima dengan nomor tiket ' || new.nomor_tiket || '.' end,
      new.diubah_oleh, 'Sistem', 'status'
    );
    if new.pelapor_id is not null then
      insert into public.notifikasi (user_id, judul, isi, pengaduan_id)
      values (new.pelapor_id, 'Pengaduan ' || new.nomor_tiket || ' diterima', 'Nomor tiket dibuat. Pantau statusnya di menu Pengaduan Saya.', new.id);
    end if;
    insert into public.notifikasi (user_id, judul, isi, pengaduan_id)
    select id, 'Pengaduan baru dari ' || rt_teks, new.nomor_tiket || ' · ' || new.judul, new.id
      from public.profiles where peran = 'rw' and status = 'aktif';
    return new;
  end if;

  if not (ganti_status or lapor_baru or catatan_baru) then
    return new;
  end if;

  insert into public.riwayat_status (pengaduan_id, status, catatan, oleh, oleh_label, jenis)
  values (
    new.id, new.status, new.catatan_terakhir, new.diubah_oleh, pelaku,
    case when lapor_baru then 'laporan' when ganti_status then 'status' else 'catatan' end
  );

  -- kabari pelapor
  if new.pelapor_id is not null then
    label := case
      when ganti_status and new.status = 'didisposisikan' then new.nomor_tiket || ' diteruskan ke ' || rt_teks
      when ganti_status and new.status = 'diproses' then new.nomor_tiket || ' kini Diproses'
      when ganti_status and new.status = 'selesai' then new.nomor_tiket || ' Selesai'
      when ganti_status and new.status = 'ditolak' then new.nomor_tiket || ' tidak dapat ditindaklanjuti'
      when lapor_baru then new.nomor_tiket || ' selesai ditangani ' || rt_teks
      else 'Catatan baru untuk ' || new.nomor_tiket
    end;
    insert into public.notifikasi (user_id, judul, isi, pengaduan_id)
    values (
      new.pelapor_id, label,
      case
        when ganti_status and new.status = 'selesai' then split_part(pelaku, ' · ', 1) || ' menutup pengaduan. Terima kasih atas laporan Anda.'
        when lapor_baru then 'Menunggu pemeriksaan dan penutupan oleh Pengurus RW 05.'
        else coalesce(new.catatan_terakhir, split_part(pelaku, ' · ', 1) || ' memperbarui pengaduan Anda.')
      end,
      new.id
    );
  end if;

  -- disposisi (atau dikembalikan RW) → pengurus RT wilayahnya
  if ganti_status and new.status = 'didisposisikan' then
    insert into public.notifikasi (user_id, judul, isi, pengaduan_id)
    select id,
           case when old.dilaporkan_selesai is not null then 'Pengaduan dikembalikan Pengurus RW' else 'Disposisi dari Pengurus RW' end,
           new.nomor_tiket || ' · ' || new.judul, new.id
      from public.profiles where peran = 'rt' and rt = new.rt and status = 'aktif';
  end if;

  -- RT melaporkan selesai → RW diminta meninjau dan menutup
  if lapor_baru then
    insert into public.notifikasi (user_id, judul, isi, pengaduan_id)
    select id, rt_teks || ' melaporkan pengaduan selesai', new.nomor_tiket || ' · ' || new.judul, new.id
      from public.profiles where peran = 'rw' and status = 'aktif';
  end if;
  return new;
end $$;
