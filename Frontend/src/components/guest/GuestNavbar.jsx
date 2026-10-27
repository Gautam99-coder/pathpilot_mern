import { useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
import BrandLogo from '../shared/BrandLogo'

const navigation = [
  { to: '/guest/career-paths', label: 'Explore paths' },
  { to: '/guest/features', label: 'Features' },
  { to: '/guest/resources', label: 'Resources' },
  { to: '/guest/about', label: 'About' },
]

export default function GuestNavbar() {
  const [menuOpen, setMenuOpen] = useState(false)

  return (
    <header className="sticky top-0 z-50 border-b border-neutral-border bg-[var(--page-card)]/90 text-[var(--page-fg)] backdrop-blur-xl">
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-6 py-3 md:px-10 lg:px-12" aria-label="Main navigation">
        <Link to="/guest/home" className="flex items-center gap-2.5" aria-label="PathPilot home">
          <BrandLogo textClassName="text-lg" />
        </Link>

        <div className="hidden items-center gap-7 lg:flex">
          {navigation.map((item, index) => <NavLink key={`${item.label}-${index}`} to={item.to} className={({ isActive }) => `text-sm transition-colors hover:text-primary ${isActive ? 'font-semibold text-primary' : 'text-neutral-text-subtle'}`}>{item.label}</NavLink>)}
        </div>

        <div className="hidden items-center gap-4 lg:flex">
          <Link to="/login" className="text-sm font-semibold text-primary hover:underline">Log in</Link>
          <Link to="/register" className="bg-primary px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-primary-dark">Get started <span aria-hidden="true">→</span></Link>
        </div>

        <button type="button" className="flex h-10 w-10 items-center justify-center border border-neutral-border text-primary lg:hidden" aria-label={menuOpen ? 'Close menu' : 'Open menu'} aria-expanded={menuOpen} onClick={() => setMenuOpen(open => !open)}>
          <span className="material-icons-round" aria-hidden="true">{menuOpen ? 'close' : 'menu'}</span>
        </button>
      </nav>

      {menuOpen && <div className="border-t border-neutral-border bg-[var(--page-card)] px-6 py-4 lg:hidden">
        <div className="mx-auto flex max-w-7xl flex-col gap-1">
          {navigation.map((item, index) => <Link key={`${item.label}-${index}`} to={item.to} onClick={() => setMenuOpen(false)} className="border-b border-neutral-border py-3 text-sm font-medium text-neutral-text-strong">{item.label}</Link>)}
          <div className="flex gap-3 pt-4"><Link to="/login" onClick={() => setMenuOpen(false)} className="flex-1 rounded-xl border border-primary px-4 py-3 text-center text-sm font-semibold text-primary">Log in</Link><Link to="/register" onClick={() => setMenuOpen(false)} className="flex-1 rounded-xl bg-primary px-4 py-3 text-center text-sm font-semibold text-white">Get started</Link></div>
        </div>
      </div>}
    </header>
  )
}
