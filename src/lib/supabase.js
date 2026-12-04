import { createClient } from '@supabase/supabase-js'

/*
  Koneksi Supabase untuk SIPEWA.
  Isi URL & anon key di file .env.local (lihat supabase/PANDUAN.md):
    VITE_SUPABASE_URL=https://xxxx.supabase.co
    VITE_SUPABASE_ANON_KEY=eyJ...
  Anon key memang boleh ada di sisi browser; keamanan data dijaga oleh Row Level Security di database.
*/
const url = import.meta.env.VITE_SUPABASE_URL
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

export const supabaseSiap = Boolean(url && anonKey)

export const supabase = supabaseSiap
  ? createClient(url, anonKey, { auth: { persistSession: true, autoRefreshToken: true } })
  : null

// Supabase Auth membutuhkan email; warga cukup memakai nama pengguna,
// jadi nama pengguna diubah menjadi alamat email internal (tidak pernah dikirimi email).
export const DOMAIN_AKUN = 'akun.sipewa.id'
export const emailDariUsername = (username) => `${username.trim().toLowerCase()}@${DOMAIN_AKUN}`

export const BUCKET_FOTO = 'foto-pengaduan'
