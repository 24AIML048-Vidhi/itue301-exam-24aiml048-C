import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function ProtectedRoute({ allowedRoles }) {
  const { token, role } = useAuth()
  const location = useLocation()
  if (!token) return <Navigate to="/" replace state={{ from: location }} />
  if (allowedRoles && !allowedRoles.includes(role)) return <Navigate to="/appointments" replace />
  return <Outlet />
}
