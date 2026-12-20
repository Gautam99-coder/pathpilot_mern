import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import {
  LayoutDashboard,
  UserCheck,
  Sparkles,
  ListChecks,
  MessageSquare,
  Route,
  Search,
  BookOpen,
  NotebookPen,
  Award,
  CreditCard,
  Lightbulb,
  Settings,
  Globe,
  LogOut,
  ChevronLeft,
  ChevronRight,
  Menu,
  X
} from 'lucide-react'
import UserLogoutButton from './UserLogoutButton'
import BrandLogo from '../shared/BrandLogo'

const MAIN_NAV = [
  { to: '/workspace/home', icon: LayoutDashboard, label: 'Dashboard', match: (p) => p === '/workspace/home' },
  { to: '/workspace/discover', icon: Sparkles, label: 'AI Discovery', match: (p) => p.includes('discover') },
  { to: '/workspace/my-plan', icon: ListChecks, label: 'Learning Plan', match: (p) => p.includes('my-plan') },
  { to: '/workspace/assistant', icon: MessageSquare, label: 'Pilot Chat', match: (p) => p.includes('assistant') }
]

const LIBRARY_NAV = [
  { to: '/workspace/career-mgmt', icon: Route, label: 'My Roadmaps', match: (p) => p.includes('career-mgmt') || p.includes('/progress/') },
  { to: '/workspace/career-paths', icon: Search, label: 'All Careers', match: (p) => p.includes('career-paths') || p.includes('/course/') },
  { to: '/workspace/resources', icon: BookOpen, label: 'Free Sources', match: (p) => p.includes('resources') },
  { to: '/workspace/notes', icon: NotebookPen, label: 'My Notes', match: (p) => p.includes('/notes') },
  { to: '/workspace/certificates', icon: Award, label: 'Certificates', match: (p) => p.includes('certificates') }
]

const ACCOUNT_NAV = [
  { to: '/workspace/onboarding', icon: UserCheck, label: 'Career Profile', match: (p) => p.includes('onboarding') },
  { to: '/workspace/path-finder', icon: Lightbulb, label: 'Path Finder', match: (p) => p.includes('path-finder') },
  { to: '/workspace/contact', icon: CreditCard, label: 'Suggest Course', match: (p) => p.includes('contact') },
  { to: '/workspace/settings', icon: Settings, label: 'Settings', match: (p) => p.includes('settings') || p.includes('profile') }
]

export default function UserSidebar() {
  const { pathname } = useLocation()
  const [mobileOpen, setMobileOpen] = useState(false)
  const [collapsed, setCollapsed] = useState(false)

  const renderGroup = (title, items) => (
    <div className="space-y-1">
      {!collapsed && (
        <p className="px-3 pb-1 font-mono-label text-[10px] text-[var(--ink-soft)]">
          {title}
        </p>
      )}
      {items.map((item) => {
        const NavIcon = item.icon
        const active = item.match(pathname)
        return (
          <Link
            key={item.to}
            to={item.to}
            title={collapsed ? item.label : undefined}
            onClick={() => setMobileOpen(false)}
            className={`group flex h-10 items-center gap-3 rounded-2xl px-3 text-[13px] font-semibold transition-all ${
              active
                ? 'bg-[#0E1220] text-[#D7F36B] shadow-[0_8px_20px_rgba(14,18,32,0.18)]'
                : 'text-[var(--ink-soft)] hover:bg-[var(--paper)] hover:text-[var(--ink)]'
            } ${collapsed ? 'justify-center px-0' : ''}`}
          >
            <NavIcon className={`h-4 w-4 shrink-0 ${active ? 'text-[#FF6A2B]' : ''}`} strokeWidth={active ? 2.2 : 1.75} />
            {!collapsed && <span className="truncate">{item.label}</span>}
          </Link>
        )
      })}
    </div>
  )

  const content = (
    <div className="flex h-full flex-col justify-between gap-4">
      <div className="space-y-4 overflow-y-auto pr-0.5">
        {/* Brand row */}
        <div className={`flex items-center ${collapsed ? 'justify-center' : 'justify-between px-1.5'}`}>
          <Link to="/" className="flex items-center" onClick={() => setMobileOpen(false)}>
            {collapsed ? (
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#0B0F1D] font-display text-sm font-extrabold text-[#FF6A2B]">
                P
              </span>
            ) : (
              <BrandLogo textClassName="text-lg" />
            )}
          </Link>
          <button
            type="button"
            onClick={() => setCollapsed((c) => !c)}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            className="hidden h-7 w-7 cursor-pointer items-center justify-center rounded-full border border-[var(--line)] text-[var(--ink-soft)] hover:text-[var(--ink)] lg:flex"
          >
            {collapsed ? <ChevronRight className="h-3.5 w-3.5" /> : <ChevronLeft className="h-3.5 w-3.5" />}
          </button>
        </div>

        <nav className="space-y-4">
          {renderGroup('Studio', MAIN_NAV)}
          {renderGroup('Library', LIBRARY_NAV)}
          {renderGroup('Account', ACCOUNT_NAV)}
        </nav>
      </div>

      {/* Footer */}
      <div className="space-y-1 border-t border-[var(--line)] pt-3">
        <Link
          to="/"
          onClick={() => setMobileOpen(false)}
          className={`flex h-9 items-center gap-3 rounded-xl px-3 text-xs font-semibold text-[var(--ink-soft)] hover:bg-[var(--paper)] hover:text-[var(--ink)] ${collapsed ? 'justify-center px-0' : ''}`}
        >
          <Globe className="h-4 w-4 shrink-0" />
          {!collapsed && <span>Back to Home</span>}
        </Link>
        <UserLogoutButton
          onLogout={() => setMobileOpen(false)}
          className={`flex h-9 w-full cursor-pointer items-center gap-3 rounded-xl px-3 text-xs font-semibold text-[var(--danger)] hover:bg-rose-50 ${collapsed ? 'justify-center px-0' : ''}`}
        >
          <LogOut className="h-4 w-4 shrink-0" />
          {!collapsed && <span>Sign out</span>}
        </UserLogoutButton>
      </div>
    </div>
  )

  return (
    <>
      <button
        type="button"
        onClick={() => setMobileOpen((o) => !o)}
        aria-label={mobileOpen ? 'Close navigation' : 'Open navigation'}
        className="fixed bottom-5 left-5 z-50 flex h-12 w-12 items-center justify-center rounded-full bg-[#0E1220] text-[#D7F36B] shadow-lg lg:hidden"
      >
        {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
      </button>

      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-[#0E1220]/45 backdrop-blur-[2px] lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Mobile Drawer */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-64 border-r border-[var(--line)] bg-[var(--surface)] p-4 transition-transform duration-300 lg:hidden ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {content}
      </aside>

      {/* Desktop Studio Rail */}
      <aside
        className={`sticky top-0 hidden h-screen shrink-0 border-r border-[var(--line)] bg-[var(--surface)]/95 p-3.5 backdrop-blur-md transition-[width] duration-200 lg:block ${
          collapsed ? 'w-[78px]' : 'w-64'
        }`}
      >
        {content}
      </aside>
    </>
  )
}
