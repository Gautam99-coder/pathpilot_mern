import { useNavigate } from 'react-router-dom'

export default function UserLogoutButton({ className = '', onLogout, children }) {
  const navigate = useNavigate()

  const logout = () => {
    for (const key of ['token', 'userRole', 'userName', 'userEmail', 'userAvatar']) {
      localStorage.removeItem(key)
    }
    sessionStorage.clear()
    onLogout?.()
    navigate('/login', { replace: true })
  }

  return <button type="button" onClick={logout} className={className}>{children}</button>
}
