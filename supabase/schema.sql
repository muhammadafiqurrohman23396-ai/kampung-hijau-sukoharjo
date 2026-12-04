-- =====================================================================
-- SIPEWA · Sistem Informasi Pengaduan Warga RW 05 (Kampung Hijau Sukoharjo)
-- Jalankan SEKALI di Supabase: Dashboard → SQL Editor → New query → tempel semua → Run.
-- Aman dijalankan ulang di project kosong; untuk mengulang dari nol, hapus dulu tabel-tabelnya.
-- =====================================================================

-- ---------- tipe data ----------
create type public.peran_akun as enum ('warga', 'rt', 'rw');
create type public.status_akun as enum ('menunggu', 'aktif', 'ditolak');
create type public.status_pengaduan as enum ('baru', 'didisposisikan', 'diproses', 'selesai', 'ditolak');
create type public.kategori_pengaduan as enum ('kebersihan', 'infrastruktur', 'keamanan', 'sosial');

-- ---------- profil pengguna (1 baris per akun auth) ----------
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  username text not null unique,
  nama text not null,
  nik text,
  alamat text,
  rt smallint check (rt between 1 and 8),
  telepon text,
  peran public.peran_akun not null default 'warga',
  jabatan text,
  status public.status_akun not null default 'menunggu',
  alasan_tolak text,
  ditinjau_oleh uuid references public.profiles (id),
  ditinjau_pada timestamptz,
  created_at timestamptz not null default now()
);

-- ---------- pengaduan ----------
create table public.pengaduan (
  id uuid primary key default gen_random_uuid(),
  nomor_tiket text unique,
  pelapor_id uuid references public.profiles (id) on delete set null,
  nama_pelapor text,                 -- untuk pengaduan lisan (warga tanpa akun / tanpa HP)
  lisan boolean not null default false,
  dicatat_oleh uuid references public.profiles (id),
  rt smallint not null check (rt between 1 and 8),
  kategori public.kategori_pengaduan not null,
  judul text not null check (char_length(judul) between 5 and 120),
  uraian text not null check (char_length(uraian) >= 10),
  lokasi text not null,
  status public.status_pengaduan not null default 'baru',
  catatan_terakhir text,             -- catatan yang menyertai perubahan status terakhir
  diubah_oleh uuid references public.profiles (id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index on public.pengaduan (rt, status);
create index on public.pengaduan (pelapor_id);

-- foto laporan (dari warga) dan foto hasil penanganan (dari RT); maksimal 3 per jenis
create table public.foto_pengaduan (
  id uuid primary key default gen_random_uuid(),
  pengaduan_id uuid not null references public.pengaduan (id) on delete cascade,
  path text not null,
  jenis text not null default 'laporan' check (jenis in ('laporan', 'hasil')),
  diunggah_oleh uuid references public.profiles (id),
  created_at timestamptz not null default now()
);

-- riwayat status (diisi otomatis oleh trigger)
create table public.riwayat_status (
  id uuid primary key default gen_random_uuid(),
  pengaduan_id uuid not null references public.pengaduan (id) on delete cascade,
  status public.status_pengaduan not null,
  catatan text,
  oleh uuid references public.profiles (id),
  created_at timestamptz not null default now()
);
create index on public.riwayat_status (pengaduan_id, created_at);

-- notifikasi (diisi otomatis oleh trigger)
create table public.notifikasi (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  judul text not null,
  isi text,
  pengaduan_id uuid references public.pengaduan (id) on delete cascade,
  dibaca boolean not null default false,
  created_at timestamptz not null default now()
);
create index on public.notifikasi (user_id, dibaca, created_at desc);

-- =====================================================================
-- fungsi bantu (security definer supaya kebijakan RLS tidak berputar-putar)
-- =====================================================================
create or replace function public.peran_saya() returns public.peran_akun
language sql stable security definer set search_path = public as $$
  select peran from public.profiles where id = auth.uid()
$$;

create or replace function public.rt_saya() returns smallint
language sql stable security definer set search_path = public as $$
  select rt from public.profiles where id = auth.uid()
$$;

create or replace function public.aktif_saya() returns boolean
language sql stable security definer set search_path = public as $$
  select coalesce((select status = 'aktif' from public.profiles where id = auth.uid()), false)
$$;

-- akun auth baru → profil warga berstatus "menunggu" (data dari formulir pendaftaran)
create or replace function public.buat_profil_baru() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, username, nama, nik, alamat, rt, telepon)
  values (
    new.id,
    lower(coalesce(new.raw_user_meta_data ->> 'username', split_part(new.email, '@', 1))),
    coalesce(new.raw_user_meta_data ->> 'nama', 'Warga'),
    new.raw_user_meta_data ->> 'nik',
    new.raw_user_meta_data ->> 'alamat',
    nullif(new.raw_user_meta_data ->> 'rt', '')::smallint,
    new.raw_user_meta_data ->> 'telepon'
  );
  return new;
end $$;

create trigger saat_akun_dibuat
  after insert on auth.users
  for each row execute function public.buat_profil_baru();

-- warga tidak boleh mengubah peran/status/RT miliknya sendiri
create or replace function public.jaga_kolom_profil() returns trigger
language plpgsql security definer set search_path = public as $$
declare p public.peran_akun := public.peran_saya();
begin
  if auth.uid() is null then return new; end if; -- dijalankan dari SQL editor / service role
  if current_setting('sipewa.lewati_jaga', true) = '1' then return new; end if; -- dipakai fungsi ajukan_ulang
  if p = 'warga' or (p = 'rt' and old.id = auth.uid()) then
    new.peran := old.peran;
    new.status := old.status;
    new.rt := old.rt;
    new.alasan_tolak := old.alasan_tolak;
  end if;
  if p = 'rt' then
    new.peran := old.peran; -- pengurus RT tidak bisa menaikkan peran orang lain
  end if;
  if new.status is distinct from old.status then
    new.ditinjau_oleh := auth.uid();
    new.ditinjau_pada := now();
  end if;
  return new;
end $$;

create trigger sebelum_profil_diubah
  before update on public.profiles
  for each row execute function public.jaga_kolom_profil();

-- nomor tiket: PG-YYMM-NNN (urutan per bulan)
create or replace function public.isi_nomor_tiket() returns trigger
language plpgsql security definer set search_path = public as $$
declare urut int;
begin
  select count(*) + 1 into urut from public.pengaduan
   where to_char(created_at, 'YYMM') = to_char(now(), 'YYMM');
  new.nomor_tiket := 'PG-' || to_char(now(), 'YYMM') || '-' || lpad(urut::text, 3, '0');
  new.updated_at := now();
  if new.diubah_oleh is null then new.diubah_oleh := auth.uid(); end if;
  return new;
end $$;

create trigger sebelum_pengaduan_dibuat
  before insert on public.pengaduan
  for each row execute function public.isi_nomor_tiket();

create or replace function public.tandai_pengaduan_diubah() returns trigger
language plpgsql as $$
begin
  new.updated_at := now();
  new.diubah_oleh := coalesce(auth.uid(), new.diubah_oleh);
  return new;
end $$;

create trigger sebelum_pengaduan_diubah
  before update on public.pengaduan
  for each row execute function public.tandai_pengaduan_diubah();

-- riwayat + notifikasi otomatis
create or replace function public.catat_riwayat_dan_kabari() returns trigger
language plpgsql security definer set search_path = public as $$
declare
  label text;
begin
  if tg_op = 'INSERT' or new.status is distinct from old.status then
    insert into public.riwayat_status (pengaduan_id, status, catatan, oleh)
    values (new.id, new.status, new.catatan_terakhir, new.diubah_oleh);

    label := case new.status
      when 'baru' then 'Pengaduan diterima'
      when 'didisposisikan' then 'Pengaduan diteruskan ke RT ' || lpad(new.rt::text, 2, '0')
      when 'diproses' then 'Pengaduan sedang ditangani'
      when 'selesai' then 'Pengaduan selesai'
      when 'ditolak' then 'Pengaduan tidak dapat ditindaklanjuti'
    end;

    -- kabari pelapor
    if new.pelapor_id is not null then
      insert into public.notifikasi (user_id, judul, isi, pengaduan_id)
      values (new.pelapor_id, label, new.nomor_tiket || ' · ' || new.judul, new.id);
    end if;

    -- pengaduan baru → semua pengurus RW
    if new.status = 'baru' then
      insert into public.notifikasi (user_id, judul, isi, pengaduan_id)
      select id, 'Pengaduan baru masuk', new.nomor_tiket || ' · ' || new.judul, new.id
        from public.profiles where peran = 'rw' and status = 'aktif';
    end if;

    -- disposisi → pengurus RT wilayah tersebut
    if new.status = 'didisposisikan' then
      insert into public.notifikasi (user_id, judul, isi, pengaduan_id)
      select id, 'Disposisi dari Pengurus RW', new.nomor_tiket || ' · ' || new.judul, new.id
        from public.profiles where peran = 'rt' and rt = new.rt and status = 'aktif';
    end if;

    -- RT selesai menangani → RW diminta meninjau & menutup
    if new.status = 'diproses' and new.catatan_terakhir is not null and tg_op = 'UPDATE' then
      insert into public.notifikasi (user_id, judul, isi, pengaduan_id)
      select id, 'Laporan tindak lanjut dari RT ' || lpad(new.rt::text, 2, '0'), new.nomor_tiket || ' · ' || new.judul, new.id
        from public.profiles where peran = 'rw' and status = 'aktif';
    end if;
  end if;
  return new;
end $$;

create trigger setelah_pengaduan_berubah
  after insert or update on public.pengaduan
  for each row execute function public.catat_riwayat_dan_kabari();

-- pendaftaran warga → kabari pengurus RT-nya; hasil verifikasi → kabari warga
create or replace function public.kabari_soal_akun() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if tg_op = 'INSERT' and new.peran = 'warga' then
    insert into public.notifikasi (user_id, judul, isi)
    select id, 'Pendaftaran warga baru', new.nama || ' menunggu verifikasi'
      from public.profiles where peran = 'rt' and rt = new.rt and status = 'aktif';
  elsif tg_op = 'UPDATE' and new.status is distinct from old.status and new.status in ('aktif', 'ditolak') then
    insert into public.notifikasi (user_id, judul, isi)
    values (
      new.id,
      case when new.status = 'aktif' then 'Akun Anda sudah aktif' else 'Pendaftaran ditolak' end,
      case when new.status = 'aktif' then 'Sekarang Anda dapat membuat pengaduan.' else new.alasan_tolak end
    );
  end if;
  return new;
end $$;

create trigger setelah_profil_berubah
  after insert or update on public.profiles
  for each row execute function public.kabari_soal_akun();

-- =====================================================================
-- Row Level Security
-- =====================================================================
alter table public.profiles enable row level security;
alter table public.pengaduan enable row level security;
alter table public.foto_pengaduan enable row level security;
alter table public.riwayat_status enable row level security;
alter table public.notifikasi enable row level security;

-- profiles
create policy "lihat profil sendiri" on public.profiles for select using (id = auth.uid());
create policy "RT melihat warga RT-nya" on public.profiles for select
  using (public.peran_saya() = 'rt' and rt = public.rt_saya());
create policy "RW melihat semua" on public.profiles for select using (public.peran_saya() = 'rw');
create policy "ubah profil sendiri" on public.profiles for update using (id = auth.uid());
create policy "RT memverifikasi warga RT-nya" on public.profiles for update
  using (public.peran_saya() = 'rt' and public.aktif_saya() and rt = public.rt_saya() and peran = 'warga');
create policy "RW mengelola semua akun" on public.profiles for update
  using (public.peran_saya() = 'rw' and public.aktif_saya());

-- pengaduan
create policy "pelapor melihat miliknya" on public.pengaduan for select using (pelapor_id = auth.uid());
create policy "RT melihat wilayahnya" on public.pengaduan for select
  using (public.peran_saya() = 'rt' and rt = public.rt_saya());
create policy "RW melihat semua pengaduan" on public.pengaduan for select using (public.peran_saya() = 'rw');
create policy "warga aktif membuat pengaduan" on public.pengaduan for insert
  with check (
    public.aktif_saya() and public.peran_saya() = 'warga'
    and pelapor_id = auth.uid() and rt = public.rt_saya() and status = 'baru' and not lisan
  );
create policy "RT mencatat pengaduan lisan" on public.pengaduan for insert
  with check (public.aktif_saya() and public.peran_saya() = 'rt' and rt = public.rt_saya() and lisan and status = 'baru');
create policy "RT menindaklanjuti wilayahnya" on public.pengaduan for update
  using (public.aktif_saya() and public.peran_saya() = 'rt' and rt = public.rt_saya())
  with check (status in ('didisposisikan', 'diproses'));
create policy "RW mengelola semua pengaduan" on public.pengaduan for update
  using (public.aktif_saya() and public.peran_saya() = 'rw');

-- foto, riwayat: mengikuti hak lihat pengaduannya
create policy "lihat foto pengaduan yang boleh dilihat" on public.foto_pengaduan for select
  using (exists (select 1 from public.pengaduan p where p.id = pengaduan_id));
create policy "unggah foto pengaduan yang boleh dilihat" on public.foto_pengaduan for insert
  with check (diunggah_oleh = auth.uid() and exists (select 1 from public.pengaduan p where p.id = pengaduan_id));
create policy "lihat riwayat pengaduan yang boleh dilihat" on public.riwayat_status for select
  using (exists (select 1 from public.pengaduan p where p.id = pengaduan_id));

-- notifikasi
create policy "lihat notifikasi sendiri" on public.notifikasi for select using (user_id = auth.uid());
create policy "tandai notifikasi sendiri" on public.notifikasi for update using (user_id = auth.uid());

-- warga yang ditolak memperbaiki data lalu mengajukan ulang (status kembali "menunggu")
create or replace function public.ajukan_ulang(p_nama text, p_nik text, p_alamat text, p_rt smallint, p_telepon text)
returns void language plpgsql security definer set search_path = public as $$
begin
  perform set_config('sipewa.lewati_jaga', '1', true);
  update public.profiles
     set nama = p_nama, nik = p_nik, alamat = p_alamat, rt = p_rt, telepon = p_telepon,
         status = 'menunggu', alasan_tolak = null, ditinjau_oleh = null, ditinjau_pada = null
   where id = auth.uid() and status = 'ditolak' and peran = 'warga';
  insert into public.notifikasi (user_id, judul, isi)
  select id, 'Pendaftaran warga diajukan ulang', p_nama || ' menunggu verifikasi'
    from public.profiles where peran = 'rt' and rt = p_rt and status = 'aktif';
end $$;
grant execute on function public.ajukan_ulang(text, text, text, smallint, text) to authenticated;

-- cek nama pengguna saat mendaftar (tanpa membuka tabel profil)
create or replace function public.username_tersedia(nama_pengguna text) returns boolean
language sql stable security definer set search_path = public as $$
  select not exists (select 1 from public.profiles where username = lower(nama_pengguna))
$$;
grant execute on function public.username_tersedia(text) to anon, authenticated;

-- =====================================================================
-- Penyimpanan foto (bucket privat, maks 5 MB, JPG/PNG)
-- =====================================================================
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('foto-pengaduan', 'foto-pengaduan', false, 5242880, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do nothing;

create policy "pengguna masuk dapat mengunggah foto" on storage.objects for insert to authenticated
  with check (bucket_id = 'foto-pengaduan' and (storage.foldername(name))[1] = auth.uid()::text);
-- foto hanya terbuka untuk pengunggahnya dan untuk yang berhak melihat pengaduannya (RLS foto_pengaduan)
create policy "lihat foto pengaduan sesuai hak" on storage.objects for select to authenticated
  using (
    bucket_id = 'foto-pengaduan'
    and (
      (storage.foldername(name))[1] = auth.uid()::text
      or exists (select 1 from public.foto_pengaduan f where f.path = name)
      or (public.peran_saya() = 'rw' and public.aktif_saya()) -- RW perlu ini untuk membersihkan foto saat menghapus pengaduan
    )
  );
