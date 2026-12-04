import { Navigate, useLocation } from 'react-router-dom'

export default function LegacyRouteRedirect() {
  const { pathname, search, hash } = useLocation()
  let nextPath

  if (pathname === '/guest/home' || pathname === '/guest') {
    nextPath = '/'
  } else if (pathname.startsWith('/guest/')) {
    nextPath = pathname.slice('/guest'.length)
  } else if (pathname === '/user' || pathname === '/user/home') {
    nextPath = '/workspace/home'
  } else {
    nextPath = `/workspace${pathname.slice('/user'.length)}`
  }

  return <Navigate to={{ pathname: nextPath, search, hash }} replace />
}
