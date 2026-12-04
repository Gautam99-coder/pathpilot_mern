import { apiFetch } from '@/api';
import { useEffect, useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
import BrandLogo from '../shared/BrandLogo'
import UserLogoutButton from './UserLogoutButton'

const links = [
  { to: '/workspace/home', label: 'Dashboard' },
  { to: '/workspace/career-mgmt', label: 'My roadmap' },
  { to: '/workspace/features', label: 'Courses' },
  { to: '/workspace/resources', label: 'Resources' },
  { to: '/workspace/certificates', label: 'Certificates' },
]

export default function UserNavbar() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [notifOpen, setNotifOpen] = useState(false)
  const [notifications, setNotifications] = useState([])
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

  /** Dismiss a single notification from the list */
  const dismissNotification = (id) => {
    setNotifications(prev => prev.filter(n => n._id !== id))
  }

  /** Mark all as read (clear all from view) */
  const markAllRead = () => {
    setNotifications([])
    setNotifOpen(false)
  }

  const unreadCount = notifications.length

  return (
    <header className="sticky top-0 z-50 border-b border-neutral-border bg-[var(--page-card)]/90 text-[var(--page-fg)] backdrop-blur-xl">
      <nav className="mx-auto flex max-w-full items-center justify-between gap-4 px-4 py-3 sm:px-6 md:px-8" aria-label="Workspace navigation">
        <Link to="/workspace/home" className="flex shrink-0 items-center gap-2.5" aria-label="PathPilot dashboard">
          <BrandLogo textClassName="text-lg" />
        </Link>

        {/* Desktop nav links */}
        <div className="hidden items-center gap-5 xl:flex">
          {links.map(item => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `border-b-2 py-2 text-sm transition-colors ${isActive
                  ? 'border-primary font-semibold text-primary'
                  : 'border-transparent text-neutral-text-subtle hover:text-primary'}`}
            >
              {item.label}
            </NavLink>
          ))}
        </div>

        <div className="flex items-center gap-2">
          {/* Notifications */}
          <div className="relative">
            <button
              type="button"
              className="relative flex h-10 w-10 items-center justify-center text-neutral-text-subtle transition hover:bg-sage/50 hover:text-primary"
              aria-label="Notifications"
              aria-expanded={notifOpen}
              onClick={() => setNotifOpen(open => !open)}
            >
              <span className="material-icons-round" aria-hidden="true">notifications</span>
              {unreadCount > 0 && (
                <span className="absolute right-1.5 top-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-clay text-[9px] font-bold text-white">
                  {unreadCount > 9 ? '9+' : unreadCount}
                </span>
              )}
            </button>

            {notifOpen && (
              <div className="absolute right-0 top-12 z-50 w-[min(22rem,calc(100vw-1rem))] border border-neutral-border bg-[var(--page-card)] text-[var(--page-fg)] shadow-paper rounded-xl overflow-hidden">
                {/* Header */}
                <div className="flex items-center justify-between border-b border-neutral-border px-4 py-3">
                  <h2 className="text-sm font-semibold">Notifications {unreadCount > 0 && <span className="ml-1 text-xs text-clay">({unreadCount})</span>}</h2>
                  {unreadCount > 0 && (
                    <button
                      type="button"
                      className="text-xs font-medium text-primary hover:underline"
                      onClick={markAllRead}
                    >
                      Mark all read
                    </button>
                  )}
                </div>

                {/* List */}
                <div className="max-h-80 overflow-y-auto">
                  {notifications.length > 0 ? (
                    notifications.map(notification => (
                      <article
                        key={notification._id}
                        className="group relative border-b border-neutral-border px-4 py-3 last:border-0 hover:bg-sage/20 transition-colors"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0 flex-1">
                            <h3 className="text-sm font-semibold leading-snug">{notification.title}</h3>
                            <p className="mt-1 text-xs leading-5 text-neutral-text-subtle">{notification.message}</p>
                            {(notification.createdAt || notification.date) && (
                              <time className="mt-1.5 block text-[10px] text-neutral-text-subtle">
                                {new Date(notification.createdAt || notification.date).toLocaleDateString('en-IN', {
                                  day: 'numeric', month: 'short', year: 'numeric'
                                })}
                              </time>
                            )}
                          </div>
                          {/* Per-notification dismiss / mark as read */}
                          <button
                            type="button"
                            title="Mark as read"
                            aria-label="Mark as read"
                            onClick={() => dismissNotification(notification._id)}
                            className="mt-0.5 flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-full text-neutral-text-subtle opacity-0 transition hover:bg-sage hover:text-primary group-hover:opacity-100"
                          >
                            <span className="material-icons-round text-sm">done</span>
                          </button>
                        </div>
                      </article>
                    ))
                  ) : (
                    <p className="px-4 py-8 text-center text-sm text-neutral-text-subtle">You're all caught up.</p>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Avatar */}
          <Link
            to="/workspace/profile"
            className="flex h-9 w-9 items-center justify-center overflow-hidden border border-neutral-border bg-sage text-xs font-semibold text-primary"
            aria-label={`Profile: ${userName}`}
          >
            {userAvatar
              ? <img src={userAvatar} alt="" className="h-full w-full object-cover" />
              : initials}
          </Link>

          {/* Mobile hamburger for nav links */}
          <button
            type="button"
            className="flex h-10 w-10 items-center justify-center border border-neutral-border text-primary xl:hidden"
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen(open => !open)}
          >
            <span className="material-icons-round" aria-hidden="true">{menuOpen ? 'close' : 'menu'}</span>
          </button>
        </div>
      </nav>

      {/* Mobile nav dropdown */}
      {menuOpen && (
        <div className="border-t border-neutral-border bg-[var(--page-card)] px-4 py-3 xl:hidden">
          <nav className="flex flex-col" aria-label="Mobile workspace navigation">
            {links.map(item => (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={() => setMenuOpen(false)}
                className={({ isActive }) =>
                  `border-b border-neutral-border py-3 text-sm ${isActive ? 'font-semibold text-primary' : 'text-neutral-text-subtle'}`}
              >
                {item.label}
              </NavLink>
            ))}
            <Link
              to="/workspace/profile"
              onClick={() => setMenuOpen(false)}
              className="py-3 text-sm text-neutral-text-subtle"
            >
              Profile and settings
            </Link>
            <UserLogoutButton
              onLogout={() => setMenuOpen(false)}
              className="border-t border-neutral-border py-3 text-left text-sm font-semibold text-rose-600"
            >
              Sign out
            </UserLogoutButton>
          </nav>
        </div>
      )}
    </header>
  )
}
