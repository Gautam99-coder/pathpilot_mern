import { Navigate, Outlet } from 'react-router-dom'

/**
 * PublicRoute: Redirects already-logged-in users away from auth pages.
 * If logged in as admin  → /admin/dashboard
 * If logged in as user   → /user/home
 * If not logged in       → renders children normally
 */
export default function PublicRoute() {
  const token = localStorage.getItem('token')
  const role  = localStorage.getItem('userRole')

  if (token) {
    return <Navigate to={role === 'admin' ? '/admin/dashboard' : '/workspace/home'} replace />
  }

  return <Outlet />
}
