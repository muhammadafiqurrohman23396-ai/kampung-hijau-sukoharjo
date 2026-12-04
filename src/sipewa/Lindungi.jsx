import { Navigate, useLocation } from 'react-router'
import { berandaPeran, useAuth } from './AuthProvider'
import { LogoMark } from './ui'

export function LayarMemuat() {
  return (
    <div className="grid min-h-svh place-items-center bg-abu-50" role="status" aria-label="Memuat">
      <LogoMark className="h-14 w-12 animate-pulse" />
    </div>
  )
}

/** /app → beranda sesuai peran. */
export function KeBeranda() {
  const { profil } = useAuth()
  return <Navigate to={berandaPeran(profil)} replace />
}

/** Hanya untuk akun aktif dengan peran tertentu; selain itu diarahkan ke tempat yang sesuai. */
export default function Lindungi({ peran, children }) {
  const { profil, memuat, sesi } = useAuth()
  const lokasi = useLocation()
  if (memuat || (sesi && !profil)) return <LayarMemuat />
  if (!profil) return <Navigate to="/masuk" replace state={{ dari: lokasi.pathname }} />
  if (profil.status !== 'aktif') return <Navigate to="/akun" replace />
  if (peran && !peran.includes(profil.peran)) return <Navigate to={berandaPeran(profil)} replace />
  return children
}
