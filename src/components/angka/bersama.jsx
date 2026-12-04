import { useEffect, useLayoutEffect, useRef } from 'react'
import { gsap, prefersReducedMotion } from '../../lib/gsap'

/**
 * Hook timeline kartu: `bangun()` mengembalikan gsap.timeline({ paused: true }).
 * aktif → diputar maju; tidak aktif → diputar mundur lebih cepat (kembali ke awal).
 */
export function useAnimasiKartu(aktif, bangun) {
  const scope = useRef(null)
  const tl = useRef(null)

  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      tl.current = bangun()
    }, scope)
    return () => ctx.revert()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    const t = tl.current
    if (!t) return
    if (prefersReducedMotion()) {
      t.progress(aktif ? 1 : 0).pause()
      return
    }
    if (aktif) t.timeScale(1).play()
    else t.timeScale(2.2).reverse()
  }, [aktif])

  return scope
}

/** Bilangan acak yang selalu sama (agar kerumunan/booth tidak berubah tiap render). */
export function acak(benih) {
  let a = benih
  return () => {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const format = (v, desimal = 0) =>
  v.toLocaleString('id-ID', { minimumFractionDigits: desimal, maximumFractionDigits: desimal })

/** Angka yang menghitung naik saat aktif (setelah animasi ilustrasi), kembali 0 saat tidak aktif. */
export function AngkaHitung({ nilai, desimal = 0, aktif, tunda = 1.2, className = '' }) {
  const el = useRef(null)
  const state = useRef({ v: 0 })

  useEffect(() => {
    const s = state.current
    const tulis = () => el.current && (el.current.textContent = format(s.v, desimal))
    if (prefersReducedMotion()) {
      s.v = aktif ? nilai : 0
      tulis()
      return
    }
    const tw = aktif
      ? gsap.to(s, { v: nilai, duration: 1.1, delay: tunda, ease: 'power2.out', onUpdate: tulis })
      : gsap.to(s, { v: 0, duration: 0.25, onUpdate: tulis })
    return () => tw.kill()
  }, [aktif, nilai, desimal, tunda])

  return (
    <span ref={el} className={`tabular-nums ${className}`}>
      {format(0, desimal)}
    </span>
  )
}
