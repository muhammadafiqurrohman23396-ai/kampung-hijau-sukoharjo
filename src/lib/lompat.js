import { ScrollTrigger } from './gsap'
import { getLenis } from './lenis'

/* Lompat ke bagian halaman (mis. '#kontak') tanpa terlihat melewati bagian lain. */

// tinggi header melayang (lihat HeaderUtama): p-3 + h-16 di HP, p-4 + h-[78px] di layar lebar
export const tinggiHeader = () => (window.innerWidth >= 1024 ? 94 : 76)

/** Pindah seketika ke bagian. refresh=true menghitung ulang posisi bagian yang di-pin GSAP dulu. */
export function lompatLangsung(hash, { refresh = false } = {}) {
  if (refresh) ScrollTrigger.refresh()
  const el = document.querySelector(hash)
  if (!el) return false
  const y = el.getBoundingClientRect().top + window.scrollY - tinggiHeader()
  const lenis = getLenis()
  // Lenis menyimpan batas gulir lama (tinggi halaman sebelumnya); hitung ulang dulu supaya lompatan tidak terpotong
  lenis?.resize()
  if (lenis) lenis.scrollTo(y, { immediate: true, force: true })
  else window.scrollTo(0, y)
  return true
}

/** Di halaman yang sama: isi halaman memudar sebentar, pindah seketika, lalu muncul lagi. */
export function lompatHalus(hash) {
  const html = document.documentElement
  html.classList.add('menuju-bagian')
  window.setTimeout(() => {
    lompatLangsung(hash)
    window.setTimeout(() => html.classList.remove('menuju-bagian'), 30)
  }, 200)
}
