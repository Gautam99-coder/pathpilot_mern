import { Navigate, Outlet } from 'react-router-dom'

/**
 * ProtectedRoute: Redirects unauthenticated users to /login.
 * Optionally checks `requiredRole` ('admin' | 'user').
 * If wrong role, redirects to the correct dashboard.
 */
export default function ProtectedRoute({ requiredRole }) {
  const token = localStorage.getItem('token')
  const role  = localStorage.getItem('userRole')

  if (!token) {
    return <Navigate to="/login" replace />
  }

  if (requiredRole && role !== requiredRole) {
    return <Navigate to={role === 'admin' ? '/admin/dashboard' : '/workspace/home'} replace />
  }

  return <Outlet />
}
