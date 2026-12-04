/** Lambang Kampung Hijau: atap rumah + dua daun. Dipakai di loader & favicon. */
export default function Logo({ className = '', title = 'Lambang Kampung Hijau Sukoharjo' }) {
  return (
    <svg viewBox="0 0 64 64" className={className} role="img" aria-label={title}>
      <path
        d="M14 33 32 18l18 15"
        fill="none"
        stroke="currentColor"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M20 31v16h24V31" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" opacity=".55" />
      <path d="M32 47c-6.5-1.8-8.6-7.4-5.8-13.4 4.8 1 7.6 5.6 5.8 13.4Z" fill="var(--color-daun)" />
      <path d="M32 47c6.5-1.8 8.6-7.4 5.8-13.4-4.8 1-7.6 5.6-5.8 13.4Z" fill="var(--color-daun)" opacity=".8" />
    </svg>
  )
}
