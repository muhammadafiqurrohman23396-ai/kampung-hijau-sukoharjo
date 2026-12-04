import Lenis from 'lenis'
import { gsap, ScrollTrigger, prefersReducedMotion } from './gsap'

let lenis = null
let terkunci = false

/** Membuat satu instance Lenis yang tersambung ke ticker GSAP. */
export function startLenis() {
  if (lenis || prefersReducedMotion()) return lenis
  lenis = new Lenis({ duration: 1.15, smoothWheel: true })
  lenis.on('scroll', ScrollTrigger.update)
  gsap.ticker.add(raf)
  gsap.ticker.lagSmoothing(0)
  if (terkunci) lenis.stop()
  return lenis
}

function raf(time) {
  lenis?.raf(time * 1000)
}

export function stopLenis() {
  if (!lenis) return
  gsap.ticker.remove(raf)
  lenis.destroy()
  lenis = null
}

/** Kunci / buka scroll halaman (dipakai saat loader tampil). */
export function lockScroll(locked) {
  terkunci = locked
  if (lenis) locked ? lenis.stop() : lenis.start()
  document.documentElement.style.overflow = locked ? 'hidden' : ''
}

export const getLenis = () => lenis
