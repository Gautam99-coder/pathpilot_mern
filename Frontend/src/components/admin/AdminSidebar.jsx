import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import {
  LayoutDashboard,
  Layers,
  Route,
  Sparkles,
  Users,
  Bell,
  GraduationCap,
  FileText,
  Settings,
  Globe,
  LogOut,
  Menu,
  X
} from 'lucide-react'
import BrandLogo from '../shared/BrandLogo'
import ThemeToggle from '../shared/ThemeToggle'

const overviewItems = [
  { to: '/admin/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/admin/categories', icon: Layers, label: 'Categories' },
  { to: '/admin/career-paths', icon: Route, label: 'Career Paths' },
  { to: '/admin/ai-quizzes', icon: Sparkles, label: 'AI Quiz Studio' },
  { to: '/admin/users', icon: Users, label: 'Users' },
  { to: '/admin/notifications', icon: Bell, label: 'Messages' },
  { to: '/admin/courses', icon: GraduationCap, label: 'Enrollments' }
]

const cmsItems = [
  { to: '/admin/manage-home', label: 'Home Page' },
  { to: '/admin/manage-about', label: 'About Page' },
  { to: '/admin/manage-features', label: 'Features Page' },
  { to: '/admin/manage-resources', label: 'Resources Page' },
  { to: '/admin/manage-contact', label: 'Contact Page' },
  { to: '/admin/manage-footer', label: 'Footer' }
]

export default function AdminSidebar() {
  const { pathname } = useLocation()
  const [mobileOpen, setMobileOpen] = useState(false)

  const linkClass = (path) => {
    const active =
      pathname === path ||
      (path === '/admin/career-paths' && (pathname.includes('create-path') || pathname.includes('edit-path')))
    return `flex min-h-9 items-center gap-2.5 rounded-[4px] px-3 py-1.5 text-[13px] font-medium transition-colors ${
      active
        ? 'bg-[var(--paper-2)] text-[var(--ink)] font-semibold'
        : 'text-[var(--ink-soft)] hover:bg-[var(--paper-2)]/60 hover:text-[var(--ink)]'
    }`
  }

  const handleLogout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('userRole')
    localStorage.removeItem('userName')
    localStorage.removeItem('userEmail')
    sessionStorage.clear()
  }

  const navContent = (
    <>
      <div className="overflow-y-auto">
        <div className="mb-5 flex items-center justify-between px-2">
          <Link to="/admin/dashboard" onClick={() => setMobileOpen(false)} className="flex items-center gap-2">
            <BrandLogo textClassName="text-base font-display font-bold" />
            <span className="font-mono-label rounded-[4px] border border-[var(--line)] px-1.5 py-0.5 text-[9px] text-[var(--ink-soft)]">
              ADMIN
            </span>
          </Link>
          <ThemeToggle className="h-8 w-8" />
        </div>

        <p className="font-mono-label px-3 pb-1.5 text-[10px] text-[var(--ink-soft)]">Operations</p>
        <nav className="space-y-0.5">
          {overviewItems.map((item) => {
            const NavIcon = item.icon
            return (
              <Link key={item.to} to={item.to} onClick={() => setMobileOpen(false)} className={linkClass(item.to)}>
                <NavIcon className="h-4 w-4 shrink-0" strokeWidth={1.5} />
                <span className="truncate">{item.label}</span>
              </Link>
            )
          })}
        </nav>

        <p className="font-mono-label px-3 pb-1.5 pt-5 text-[10px] text-[var(--ink-soft)]">Content</p>
        <nav className="space-y-0.5">
          {cmsItems.map((item) => (
            <Link key={item.to} to={item.to} onClick={() => setMobileOpen(false)} className={linkClass(item.to)}>
              <FileText className="h-3.5 w-3.5 shrink-0" strokeWidth={1.5} />
              <span className="truncate">{item.label}</span>
            </Link>
          ))}
        </nav>

        <p className="font-mono-label px-3 pb-1.5 pt-5 text-[10px] text-[var(--ink-soft)]">System</p>
        <Link to="/admin/settings" onClick={() => setMobileOpen(false)} className={linkClass('/admin/settings')}>
          <Settings className="h-4 w-4 shrink-0" strokeWidth={1.5} />
          <span>Settings</span>
        </Link>
      </div>

      <div className="space-y-0.5 border-t border-[var(--line)] pt-3">
        <Link
          to="/"
          onClick={() => setMobileOpen(false)}
          className="flex min-h-9 items-center gap-2.5 rounded-[4px] px-3 py-1.5 text-[13px] font-medium text-[var(--ink-soft)] hover:bg-[var(--paper-2)] hover:text-[var(--ink)]"
        >
          <Globe className="h-4 w-4 shrink-0" strokeWidth={1.5} />
          <span>Public Site</span>
        </Link>
        <Link
          to="/login"
          onClick={handleLogout}
          className="flex min-h-9 items-center gap-2.5 rounded-[4px] px-3 py-1.5 text-[13px] font-medium text-[var(--danger)] hover:bg-[color-mix(in_srgb,var(--danger)_8%,transparent)]"
        >
          <LogOut className="h-4 w-4 shrink-0" strokeWidth={1.5} />
          <span>Logout</span>
        </Link>
      </div>
    </>
  )

  return (
    <>
      <button
        type="button"
        aria-label={mobileOpen ? 'Close admin menu' : 'Open admin menu'}
        onClick={() => setMobileOpen((o) => !o)}
        className="fixed bottom-5 left-5 z-50 flex h-12 w-12 items-center justify-center rounded-full border border-[var(--line)] bg-[var(--surface)] text-[var(--ink)] shadow-[var(--shadow-raised)] lg:hidden"
      >
        {mobileOpen ? <X className="h-5 w-5" strokeWidth={1.5} /> : <Menu className="h-5 w-5" strokeWidth={1.5} />}
      </button>

      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-[#0E1220]/50 backdrop-blur-[2px] lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-60 flex-col justify-between border-r border-[var(--line)] bg-[var(--surface)] p-3 transition-transform duration-300 lg:hidden ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {navContent}
      </aside>

      <aside className="sticky top-0 hidden h-screen w-56 shrink-0 flex-col justify-between border-r border-[var(--line)] bg-[var(--surface)] p-3 lg:flex">
        {navContent}
      </aside>
    </>
  )
}
