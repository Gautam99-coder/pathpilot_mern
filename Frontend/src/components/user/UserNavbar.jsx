import { apiFetch } from '@/api';
import { useEffect, useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
import BrandLogo from '../shared/BrandLogo'

const links = [
  { to: '/user/home', label: 'Dashboard' },
  { to: '/user/career-mgmt', label: 'My roadmap' },
  { to: '/user/features', label: 'Courses' },
  { to: '/user/resources', label: 'Resources' },
  { to: '/user/certificates', label: 'Certificates' },
]

export default function UserNavbar() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [notifOpen, setNotifOpen] = useState(false)
  const [notifications, setNotifications] = useState([])
  const [notificationsHidden, setNotificationsHidden] = useState(false)
  const userName = localStorage.getItem('userName') || 'Learner'
  const userAvatar = localStorage.getItem('userAvatar')
  const initials = userName.split(' ').filter(Boolean).map(part => part[0]).join('').slice(0, 2).toUpperCase()

  useEffect(() => {
    const token = localStorage.getItem('token')
    if (!token) return undefined
    const controller = new AbortController()
    apiFetch('/api/user/notifications', {
      headers: { Authorization: `Bearer ${token}` },
      signal: controller.signal,
    })
      .then(response => response.ok ? response.json() : [])
      .then(data => setNotifications(Array.isArray(data) ? data : []))
      .catch(error => { if (error.name !== 'AbortError') console.error('Could not load notifications', error) })
    return () => controller.abort()
  }, [])

  return (
    <header className="sticky top-0 z-50 border-b border-neutral-border bg-[var(--page-card)]/90 text-[var(--page-fg)] backdrop-blur-xl">
      <nav className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-6 py-3 md:px-10 lg:px-12" aria-label="Workspace navigation">
        <Link to="/user/home" className="flex shrink-0 items-center gap-2.5" aria-label="PathPilot dashboard">
          <BrandLogo textClassName="text-lg" />
        </Link>

        <div className="hidden items-center gap-5 xl:flex">
          {links.map(item => <NavLink key={item.to} to={item.to} className={({ isActive }) => `border-b-2 py-2 text-sm transition-colors ${isActive ? 'border-primary font-semibold text-primary' : 'border-transparent text-neutral-text-subtle hover:text-primary'}`}>{item.label}</NavLink>)}
        </div>

        <div className="flex items-center gap-2">
          <div className="relative">
            <button type="button" className="flex h-10 w-10 items-center justify-center text-neutral-text-subtle transition hover:bg-sage/50 hover:text-primary" aria-label="Notifications" aria-expanded={notifOpen} onClick={() => setNotifOpen(open => !open)}>
              <span className="material-icons-round" aria-hidden="true">notifications</span>
              {notifications.length > 0 && <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-clay" aria-label="New notifications" />}
            </button>
            {notifOpen && <div className="absolute right-0 top-12 z-50 w-[min(22rem,calc(100vw-2rem))] border border-neutral-border bg-[var(--page-card)] text-[var(--page-fg)] shadow-paper">
              <div className="flex items-center justify-between border-b border-neutral-border px-4 py-3"><h2 className="text-sm font-semibold">Notifications</h2><button type="button" className="text-xs font-medium text-primary hover:underline" onClick={() => setNotificationsHidden(true)}>Hide all</button></div>
              <div className="max-h-80 overflow-y-auto">
                {!notificationsHidden && notifications.length > 0 ? notifications.map(notification => <article key={notification._id} className="border-b border-neutral-border px-4 py-3 last:border-0"><h3 className="text-sm font-semibold">{notification.title}</h3><p className="mt-1 text-xs leading-5 text-neutral-text-subtle">{notification.message}</p>{(notification.createdAt || notification.date) && <time className="mt-2 block text-[10px] text-neutral-text-subtle">{new Date(notification.createdAt || notification.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</time>}</article>) : <p className="px-4 py-8 text-center text-sm text-neutral-text-subtle">You’re all caught up.</p>}
              </div>
            </div>}
          </div>
          <Link to="/user/profile" className="flex h-9 w-9 items-center justify-center overflow-hidden border border-neutral-border bg-sage text-xs font-semibold text-primary" aria-label={`Profile: ${userName}`}>
            {userAvatar ? <img src={userAvatar} alt="" className="h-full w-full object-cover" /> : initials}
          </Link>
          <button type="button" className="flex h-10 w-10 items-center justify-center border border-neutral-border text-primary xl:hidden" aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'} aria-expanded={menuOpen} onClick={() => setMenuOpen(open => !open)}>
            <span className="material-icons-round" aria-hidden="true">{menuOpen ? 'close' : 'menu'}</span>
          </button>
        </div>
      </nav>

      {menuOpen && <div className="border-t border-neutral-border bg-[var(--page-card)] px-6 py-3 xl:hidden"><nav className="mx-auto flex max-w-7xl flex-col" aria-label="Mobile workspace navigation">{links.map(item => <NavLink key={item.to} to={item.to} onClick={() => setMenuOpen(false)} className={({ isActive }) => `border-b border-neutral-border py-3 text-sm ${isActive ? 'font-semibold text-primary' : 'text-neutral-text-subtle'}`}>{item.label}</NavLink>)}<Link to="/user/profile" onClick={() => setMenuOpen(false)} className="py-3 text-sm text-neutral-text-subtle">Profile and settings</Link></nav></div>}
    </header>
  )
}
