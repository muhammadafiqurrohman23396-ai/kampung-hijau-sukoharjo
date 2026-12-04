import { Link } from 'react-router'
import { PlugZap } from 'lucide-react'
import { LogoMark, Tombol } from './ui'

/** Tampil bila URL & anon key Supabase belum diisi di .env.local. */
export default function BelumTersambung() {
  return (
    <main className="grid min-h-svh place-items-center bg-abu-50 px-6 py-16 text-abu-900">
      <div className="w-full max-w-md rounded-[28px] border border-abu-200 bg-white p-8 text-center">
        <LogoMark className="mx-auto h-14 w-12" />
        <span className="mx-auto mt-6 grid size-14 place-items-center rounded-full bg-coklat-50 text-coklat">
          <PlugZap className="size-7" aria-hidden="true" />
        </span>
        <h1 className="mt-4 text-2xl font-bold">SIPEWA belum tersambung</h1>
        <p className="mt-3 leading-relaxed text-abu-500">
          Database Supabase belum diatur. Isi <code className="rounded bg-abu-100 px-1.5 py-0.5 text-[0.9em]">VITE_SUPABASE_URL</code> dan{' '}
          <code className="rounded bg-abu-100 px-1.5 py-0.5 text-[0.9em]">VITE_SUPABASE_ANON_KEY</code> di file <code className="rounded bg-abu-100 px-1.5 py-0.5 text-[0.9em]">.env.local</code>, lalu jalankan ulang server.
        </p>
        <Tombol as={Link} to="/" varian="garis" besar penuh className="mt-8">
          Kembali ke website
        </Tombol>
      </div>
    </main>
  )
}
