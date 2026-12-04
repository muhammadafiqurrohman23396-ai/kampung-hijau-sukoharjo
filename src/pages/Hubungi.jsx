import { useLayoutEffect, useRef, useState } from 'react'
import { Link } from 'react-router'
import { gsap, prefersReducedMotion } from '../lib/gsap'
import { hubungi, identitas } from '../data/kampung'
import { KepalaKabar } from '../components/kabar/bagian'
import { Ikon } from '../components/IkonSosial'

/*
  Halaman Hubungi Kami (/hubungi).
  Atas: kartu gelap "Saluran utama" (WhatsApp + media sosial). Bawah: formulir kerja sama
  yang dikirim ke email pengelola lewat FormSubmit (gratis, tanpa server sendiri).
  Warna mengikuti palet kampung: hijau tua + coklat muda (lihat index.css).
*/

// motif kawung samar untuk latar kartu gelap
const KAWUNG =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='56' height='56'%3E%3Cg fill='none' stroke='%23ffffff' stroke-opacity='.06' stroke-width='1.2'%3E%3Cellipse cx='28' cy='12' rx='7' ry='11'/%3E%3Cellipse cx='28' cy='44' rx='7' ry='11'/%3E%3Cellipse cx='12' cy='28' rx='11' ry='7'/%3E%3Cellipse cx='44' cy='28' rx='11' ry='7'/%3E%3C/g%3E%3C/svg%3E\")"

const PanahSerong = () => (
  <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
    <path d="M7 17 17 7M8 7h9v9" />
  </svg>
)

/* ---------------- kartu saluran utama ---------------- */

function SaluranUtama() {
  const saluran = hubungi.sosmed
  return (
    <div
      className="hb-masuk relative overflow-hidden rounded-[22px] bg-hijau-gelap text-gading shadow-[0_40px_80px_-50px_rgba(20,42,33,.9)]"
      style={{ backgroundImage: KAWUNG }}
    >
      <div className="pointer-events-none absolute -right-24 -top-24 size-[380px] rounded-full bg-[radial-gradient(circle,rgba(212,174,135,.16),transparent_65%)]" />
      <div className="relative grid grid-cols-1 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]">
        {/* kiri: WhatsApp */}
        <div className="p-7 sm:p-10 lg:p-14">
          <p className="text-[0.78rem] font-semibold uppercase tracking-[0.2em] text-coklat-muda">Saluran utama</p>
          <h2 className="mt-4 font-serif text-[clamp(2.1rem,3.8vw,3rem)] font-semibold leading-[1.04]">
            Kirim pesan,
            <br />
            langsung ke kami.
          </h2>
          <p className="mt-5 max-w-[28rem] text-[1.05rem] leading-relaxed text-white/70">
            WhatsApp paling cepat dibalas, untuk pertanyaan, rencana kunjungan, atau ajakan kerja sama.
          </p>
          <a
            href={hubungi.whatsapp.href}
            target="_blank"
            rel="noreferrer"
            className="mt-8 inline-flex min-h-14 items-center gap-3 rounded-xl bg-coklat-muda px-6 text-base font-bold text-hijau-gelap transition-[background-color,transform] hover:bg-coklat-pucat active:scale-[0.98]"
          >
            <Ikon nama="whatsapp" className="size-6" />
            Chat WhatsApp
          </a>
          <div className="mt-10 flex flex-col gap-3 text-[0.95rem] text-white/70 sm:flex-row sm:flex-wrap sm:items-center sm:gap-8">
            <span className="font-mono tracking-[0.02em] text-white/85">{hubungi.whatsapp.label}</span>
            <span className="inline-flex items-center gap-2">
              <svg viewBox="0 0 24 24" className="size-[18px]" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
                <circle cx="12" cy="12" r="9" />
                <path d="M12 7v5l3 2" strokeLinecap="round" />
              </svg>
              {hubungi.jamBalas}
            </span>
          </div>
        </div>

        {/* kanan: media sosial + email */}
        <div className="border-t border-white/10 p-7 sm:p-10 lg:my-12 lg:border-l lg:border-t-0 lg:px-12 lg:py-2">
          <p className="text-[0.78rem] font-semibold uppercase tracking-[0.2em] text-coklat-muda">Media sosial</p>
          <ul className="mt-5 grid grid-cols-1 gap-3">
            {saluran.map((s) => (
              <li key={s.nama}>
                <a
                  href={s.href}
                  {...(s.href.startsWith('http') ? { target: '_blank', rel: 'noreferrer' } : {})}
                  className="group flex items-center gap-4 rounded-xl border border-white/10 bg-white/[0.04] p-3.5 transition-colors hover:border-white/25 hover:bg-white/[0.08]"
                >
                  <span className="grid size-12 shrink-0 place-items-center rounded-lg bg-white/10 text-white transition-colors group-hover:bg-coklat-muda group-hover:text-hijau-gelap">
                    <Ikon nama={s.ikon} className="size-[22px]" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block font-serif text-[1.15rem] font-semibold leading-tight text-white">{s.nama}</span>
                    <span className="block font-mono text-[0.8rem] text-white/55">{s.akun}</span>
                  </span>
                  <span className="text-white/45 transition-[color,transform] group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-coklat-muda">
                    <PanahSerong />
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  )
}

/* ---------------- formulir kerja sama ---------------- */

const KOLOM =
  'mt-2 block w-full rounded-lg border border-susu-tua bg-white px-4 py-3.5 text-[1.02rem] text-ink placeholder:text-ink/35 transition-[border-color,box-shadow] outline-none focus:border-coklat focus:shadow-[0_0_0_3px_rgba(46,87,67,.18)]'

function Label({ children, wajib, htmlFor }) {
  return (
    <label htmlFor={htmlFor} className="text-[0.98rem] font-semibold text-ink">
      {children}
      {wajib && <span className="ml-0.5 text-coklat">*</span>}
    </label>
  )
}

function FormKerjaSama() {
  const [jenis, setJenis] = useState(hubungi.jenisKerjaSama[0])
  const [status, setStatus] = useState('siap') // siap | mengirim | terkirim | gagal
  const [pesanGagal, setPesanGagal] = useState('')

  const kirim = async (e) => {
    e.preventDefault()
    const f = e.currentTarget
    const d = new FormData(f)
    if (d.get('_honey')) return // isian jebakan robot terisi: abaikan
    setStatus('mengirim')
    try {
      const res = await fetch(`https://formsubmit.co/ajax/${hubungi.emailTujuan}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          _subject: `Ajakan kerja sama dari ${d.get('nama')} (${jenis})`,
          _template: 'table',
          _captcha: 'false',
          Nama: d.get('nama'),
          email: d.get('email'),
          'Nomor HP': d.get('hp') || '-',
          'Asal / instansi': d.get('asal') || '-',
          'Jenis kerja sama': jenis,
          Rencana: d.get('pesan'),
        }),
      })
      const hasil = await res.json().catch(() => ({}))
      if (res.ok && String(hasil.success) === 'true') {
        setStatus('terkirim')
        f.reset()
      } else {
        setPesanGagal(hasil.message || 'Server email sedang tidak bisa dihubungi.')
        setStatus('gagal')
      }
    } catch {
      setPesanGagal('Periksa koneksi internet lalu coba lagi.')
      setStatus('gagal')
    }
  }

  if (status === 'terkirim') {
    return (
      <div className="rounded-[22px] border border-susu-tua bg-white p-8 text-center sm:p-12" role="status">
        <span className="mx-auto grid size-16 place-items-center rounded-full bg-coklat text-white">
          <svg viewBox="0 0 24 24" className="size-8" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="m5 12.5 4.5 4.5L19 7.5" />
          </svg>
        </span>
        <p className="mt-6 font-serif text-[1.7rem] font-semibold leading-tight text-hijau">Pesan terkirim, matur nuwun!</p>
        <p className="mx-auto mt-3 max-w-md text-[1.05rem] leading-relaxed text-ink/70">
          Pengurus akan membalas lewat email atau WhatsApp dalam 1-3 hari kerja.
        </p>
        <button
          type="button"
          onClick={() => setStatus('siap')}
          className="mt-8 inline-flex min-h-12 items-center rounded-full border border-hijau/30 px-6 font-semibold text-hijau transition-colors hover:border-hijau"
        >
          Kirim pesan lain
        </button>
      </div>
    )
  }

  const mengirim = status === 'mengirim'
  return (
    <form onSubmit={kirim} className="rounded-[22px] border border-susu-tua bg-white/70 p-6 sm:p-9" aria-describedby="hb-catatan">
      {/* jebakan robot: disembunyikan dari pengunjung */}
      <input type="text" name="_honey" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />

      <div className="grid gap-6 sm:grid-cols-2">
        <div>
          <Label htmlFor="hb-nama" wajib>Nama</Label>
          <input id="hb-nama" name="nama" required autoComplete="name" placeholder="Nama Anda" className={KOLOM} />
        </div>
        <div>
          <Label htmlFor="hb-email" wajib>Email</Label>
          <input id="hb-email" name="email" type="email" required autoComplete="email" placeholder="email@anda.com" className={KOLOM} />
        </div>
        <div>
          <Label htmlFor="hb-hp">Nomor HP</Label>
          <input id="hb-hp" name="hp" type="tel" inputMode="tel" autoComplete="tel" placeholder="08xx-xxxx-xxxx" className={KOLOM} />
        </div>
        <div>
          <Label htmlFor="hb-asal">Asal kampung / instansi</Label>
          <input id="hb-asal" name="asal" autoComplete="organization" placeholder="Mis. RW 03 Wonokromo" className={KOLOM} />
        </div>
      </div>

      <fieldset className="mt-7">
        <legend className="text-[0.98rem] font-semibold text-ink">Jenis kerja sama</legend>
        <div className="mt-3 flex flex-wrap gap-2">
          {hubungi.jenisKerjaSama.map((j) => {
            const pilih = j === jenis
            return (
              <button
                key={j}
                type="button"
                onClick={() => setJenis(j)}
                aria-pressed={pilih}
                className={`inline-flex min-h-11 items-center gap-2 rounded-full border px-4 text-[0.95rem] font-medium transition-colors ${
                  pilih ? 'border-hijau bg-hijau text-white' : 'border-susu-tua bg-white text-ink/75 hover:border-hijau/50'
                }`}
              >
                {pilih && (
                  <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="m5 12.5 4.5 4.5L19 7.5" />
                  </svg>
                )}
                {j}
              </button>
            )
          })}
        </div>
      </fieldset>

      <div className="mt-7">
        <Label htmlFor="hb-pesan" wajib>Ceritakan rencananya</Label>
        <textarea
          id="hb-pesan"
          name="pesan"
          required
          rows={6}
          placeholder="Kegiatan seperti apa, kapan, dan apa yang Anda bayangkan bersama Kampung Hijau?"
          className={`${KOLOM} resize-y`}
        />
      </div>

      {status === 'gagal' && (
        <p className="mt-6 rounded-lg bg-[#fdecea] px-4 py-3 text-[0.95rem] leading-relaxed text-[#8a1c12]" role="alert">
          Pesan belum terkirim. {pesanGagal} Anda juga bisa langsung{' '}
          <a href={hubungi.whatsapp.href} target="_blank" rel="noreferrer" className="font-semibold underline">
            chat WhatsApp
          </a>
          .
        </p>
      )}

      <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <p id="hb-catatan" className="text-[0.9rem] leading-relaxed text-ink/55">
          Kolom bertanda <span className="text-coklat">*</span> wajib diisi. Pesan dikirim ke email pengurus RW 05.
        </p>
        <button
          type="submit"
          disabled={mengirim}
          className="inline-flex min-h-14 shrink-0 items-center justify-center gap-3 rounded-full bg-hijau-gelap px-8 text-base font-bold text-white transition-[background-color,transform] hover:bg-hijau active:scale-[0.98] disabled:cursor-wait disabled:opacity-70"
        >
          {mengirim ? (
            <>
              <span className="size-4 animate-spin rounded-full border-2 border-white/30 border-t-white" aria-hidden="true" />
              Mengirim…
            </>
          ) : (
            <>
              Kirim pesan
              <span aria-hidden="true">→</span>
            </>
          )}
        </button>
      </div>
    </form>
  )
}

const DAUN = (
  <svg viewBox="0 0 24 24" className="mt-1 size-5 shrink-0 text-coklat" fill="currentColor" aria-hidden="true">
    <path d="M20 4c-7.5 0-13 3.6-14.6 9.3-.5 1.8-.4 3.6.2 5.2L3.3 20.8l1.4 1.4 2.3-2.3c1.5.6 3.2.7 4.9.3C17.7 18.6 20 12.9 20 4Zm-9.5 13.1 5.2-6.6-6.8 5c.1-.4.2-.8.3-1.1C10.4 10.8 14 8.3 18 7.6c-.6 5.2-3.2 8.6-7.5 9.5Z" />
  </svg>
)

const CONTOH = [
  'Studi banding bank sampah dan kebun hidroponik',
  'KKN, penelitian, atau pengabdian masyarakat',
  'Kegiatan bareng komunitas dan karang taruna',
  'Sponsor lomba 17-an dan bazar UMKM warga',
]

export default function Hubungi() {
  const isi = useRef(null)

  useLayoutEffect(() => {
    if (prefersReducedMotion()) return
    const ctx = gsap.context(() => {
      gsap.utils.toArray('.hb-masuk').forEach((el) => {
        gsap.from(el, { y: 36, autoAlpha: 0, duration: 0.9, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 85%' } })
      })
    }, isi)
    return () => ctx.revert()
  }, [])

  return (
    <main className="min-h-svh bg-gading text-ink">
      <KepalaKabar
        jejak={[{ label: 'Beranda', to: '/' }, { label: 'Hubungi' }]}
        judul="Hubungi Kami"
        deskripsi="Ingin berkunjung, belajar bareng, atau mengajak Kampung Hijau bekerja sama? Pilih saluran yang paling nyaman, kami senang mendengar dari Anda."
        kembali="/#kontak"
      />

      <div ref={isi} className="mx-auto max-w-[1280px] px-4 py-16 sm:px-8 sm:py-24 lg:px-14">
        <SaluranUtama />

        <section className="mt-20 grid gap-12 sm:mt-28 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] lg:gap-16" aria-labelledby="hb-judul">
          <div className="hb-masuk lg:pt-2">
            <p className="text-[0.78rem] font-semibold uppercase tracking-[0.2em] text-coklat">Mari berkolaborasi</p>
            <h2 id="hb-judul" className="mt-4 font-serif text-[clamp(2.05rem,3.7vw,2.9rem)] font-semibold leading-[1.04] text-ink">
              Mari ciptakan
              <br />
              sesuatu bersama.
            </h2>
            <p className="mt-6 max-w-[30rem] text-[1.08rem] leading-relaxed text-ink/70">
              Punya ide kegiatan antar kampung, program kampus, komunitas, atau acara warga?
            </p>
            <p className="mt-3 max-w-[30rem] text-[1.08rem] leading-relaxed text-ink/70">
              Ceritakan kepada kami. Mari temukan peluang, saling belajar, dan tumbuh bersama {identitas.namaPendek}.
            </p>

            <p className="mt-10 text-[0.78rem] font-semibold uppercase tracking-[0.2em] text-ink/50">Yang pernah dan bisa kami lakukan</p>
            <ul className="mt-4 grid gap-3">
              {CONTOH.map((c) => (
                <li key={c} className="flex gap-3 text-[1.02rem] leading-snug text-ink/80">
                  {DAUN}
                  {c}
                </li>
              ))}
            </ul>
          </div>

          <div className="hb-masuk">
            <FormKerjaSama />
          </div>
        </section>
      </div>

      <section className="bg-hijau-gelap text-white">
        <div className="mx-auto flex max-w-[1280px] flex-col items-start justify-between gap-8 px-4 py-16 sm:px-8 lg:flex-row lg:items-center lg:px-14">
          <div>
            <p className="font-serif text-[clamp(1.65rem,2.7vw,2.2rem)] leading-tight">Warga yang ingin melapor?</p>
            <p className="mt-3 max-w-xl text-[1.05rem] leading-relaxed text-white/65">
              Keluhan seperti jalan rusak atau lampu mati lebih cepat ditangani lewat SIPEWA, bukan formulir ini.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link to="/masuk" className="inline-flex min-h-14 items-center rounded-full bg-coklat-muda px-7 text-base font-bold text-hijau-gelap transition-colors hover:bg-coklat-pucat">
              Ajukan pengaduan
            </Link>
            <Link to="/#kontak" className="inline-flex min-h-14 items-center rounded-full border border-white/30 px-7 text-base font-semibold text-white transition-colors hover:border-white">
              Kontak darurat
            </Link>
          </div>
        </div>
      </section>
    </main>
  )
}
