import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { ArrowUpRight, ChevronDown, Menu, Search, X } from 'lucide-react'
import { apiFetch } from '@/api'
import BrandLogo from '../shared/BrandLogo'
import ThemeToggle from '../shared/ThemeToggle'

export default function GuestNavbar() {
  const navigate = useNavigate()
  const [menuOpen, setMenuOpen] = useState(false)
  const [careersOpen, setCareersOpen] = useState(false)
  const [categories, setCategories] = useState([])
  const [searchQuery, setSearchQuery] = useState('')
  const dropdownRef = useRef(null)

  const token = localStorage.getItem('token')
  const role = localStorage.getItem('userRole')
  const dashboardPath = role === 'admin' ? '/admin/dashboard' : '/workspace/home'
  const dashboardLabel = role === 'admin' ? 'Admin' : 'Workspace'

  useEffect(() => {
    apiFetch('/api/career/categories')
      .then((r) => (r.ok ? r.json() : []))
      .then((data) => {
        if (Array.isArray(data)) setCategories(data)
      })
      .catch(() => {})
  }, [])

  useEffect(() => {
    const onClick = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setCareersOpen(false)
      }
    }
    const onKey = (e) => {
      if (e.key === 'Escape') {
        setCareersOpen(false)
        setMenuOpen(false)
      }
    }
    document.addEventListener('mousedown', onClick)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onClick)
      document.removeEventListener('keydown', onKey)
    }
  }, [])

  const submitSearch = (e) => {
    e.preventDefault()
    const q = searchQuery.trim()
    navigate(q ? `/career-paths?q=${encodeURIComponent(q)}` : '/career-paths')
    setMenuOpen(false)
  }

  return (
    <header className="sticky top-0 z-50 border-b border-[var(--line)] bg-[var(--surface)]/90 backdrop-blur-xl">
      {/* Multi-color cerebral accent hairline */}
      <div className="h-[3px] w-full bg-gradient-to-r from-[#FF6A2B] via-[#5B3DF0] to-[#D7F36B]" aria-hidden="true" />

      <nav className="mx-auto flex h-16 max-w-[1360px] items-center justify-between gap-4 px-5 md:px-8" aria-label="Main navigation">
        {/* Brand */}
        <Link to="/" className="flex shrink-0 items-center" aria-label="PathPilot home">
          <BrandLogo textClassName="text-lg" />
        </Link>

        {/* Search Bar */}
        <form onSubmit={submitSearch} className="hidden max-w-xs flex-1 items-center lg:flex">
          <div className="relative flex w-full items-center">
            <Search className="pointer-events-none absolute left-3.5 h-4 w-4 text-[var(--ink-soft)]" strokeWidth={1.75} />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search Python, Medical, CA, UPSC..."
              aria-label="Search career paths"
              className="h-9 w-full rounded-full border border-[var(--line)] bg-[var(--paper)] pl-9 pr-3 text-xs font-medium text-[var(--ink)] outline-none transition focus:border-[#5B3DF0] focus:bg-[var(--surface)]"
            />
          </div>
        </form>

        {/* Center Links */}
        <div className="hidden items-center gap-6 xl:flex">
          <div ref={dropdownRef} className="relative">
            <button
              type="button"
              onClick={() => setCareersOpen((o) => !o)}
              aria-expanded={careersOpen}
              className="flex cursor-pointer items-center gap-1 text-sm font-semibold text-[var(--ink)] transition hover:text-[#FF6A2B]"
            >
              <span>Fields</span>
              <ChevronDown className={`h-3.5 w-3.5 transition-transform ${careersOpen ? 'rotate-180' : ''}`} />
            </button>

            {careersOpen && (
              <div className="absolute left-1/2 top-full mt-3 w-[500px] -translate-x-1/2 rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-2.5 shadow-[var(--shadow-raised)]">
                <div className="grid grid-cols-2 gap-1.5">
                  {categories.map((cat) => (
                    <Link
                      key={cat._id || cat.slug}
                      to={`/career-paths?q=${encodeURIComponent(cat.name.split('&')[0].trim())}`}
                      onClick={() => setCareersOpen(false)}
                      className="rounded-xl p-3 transition hover:bg-[var(--paper)]"
                    >
                      <p className="text-sm font-bold text-[var(--ink)]">{cat.name}</p>
                      <p className="mt-0.5 line-clamp-1 text-xs text-[var(--ink-soft)]">{cat.description}</p>
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>

          <NavLink to="/career-paths" className={({ isActive }) => `text-sm font-semibold transition hover:text-[#FF6A2B] ${isActive ? 'text-[#FF6A2B]' : 'text-[var(--ink-soft)]'}`}>
            Roadmaps
          </NavLink>
          <NavLink to="/path-finder" className={({ isActive }) => `text-sm font-semibold transition hover:text-[#FF6A2B] ${isActive ? 'text-[#FF6A2B]' : 'text-[var(--ink-soft)]'}`}>
            Path Finder
          </NavLink>
          <NavLink to="/resources" className={({ isActive }) => `text-sm font-semibold transition hover:text-[#FF6A2B] ${isActive ? 'text-[#FF6A2B]' : 'text-[var(--ink-soft)]'}`}>
            Free Sources
          </NavLink>
          <NavLink to="/contact" className={({ isActive }) => `text-sm font-semibold transition hover:text-[#FF6A2B] ${isActive ? 'text-[#FF6A2B]' : 'text-[var(--ink-soft)]'}`}>
            Contact
          </NavLink>
        </div>

        {/* Right Actions */}
        <div className="hidden items-center gap-2.5 xl:flex">
          <ThemeToggle />
          {!token && (
            <Link
              to="/register"
              className="inline-flex h-9 items-center rounded-full border border-[var(--line)] bg-[var(--paper)] px-4 text-xs font-bold text-[var(--ink)] transition hover:border-[var(--ink)]"
            >
              Sign up free
            </Link>
          )}
          <Link
            to={token ? dashboardPath : '/login'}
            className="inline-flex h-9 items-center gap-1.5 rounded-full bg-[#0E1220] px-4 text-xs font-bold text-white transition hover:bg-[#FF6A2B]"
          >
            {token ? dashboardLabel : 'Log in'}
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {/* Mobile Actions */}
        <div className="flex items-center gap-2 xl:hidden">
          <ThemeToggle />
          <button
            type="button"
            onClick={() => setMenuOpen((o) => !o)}
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            className="flex h-9 w-9 items-center justify-center rounded-full border border-[var(--line)] text-[var(--ink)]"
          >
            {menuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </nav>

      {/* Mobile Drawer */}
      {menuOpen && (
        <div className="border-t border-[var(--line)] bg-[var(--surface)] px-5 py-4 xl:hidden">
          <form onSubmit={submitSearch} className="relative mb-3">
            <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-[var(--ink-soft)]" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search any career field..."
              aria-label="Search career paths"
              className="h-9 w-full rounded-full border border-[var(--line)] bg-[var(--paper)] pl-9 pr-3 text-sm outline-none"
            />
          </form>
          <div className="flex flex-col divide-y divide-[var(--line)]">
            <Link to="/career-paths" onClick={() => setMenuOpen(false)} className="py-3 text-sm font-semibold">Roadmaps</Link>
            <Link to="/features" onClick={() => setMenuOpen(false)} className="py-3 text-sm font-semibold">How it works</Link>
            <Link to="/resources" onClick={() => setMenuOpen(false)} className="py-3 text-sm font-semibold">Free Sources</Link>
            <Link to="/path-finder" onClick={() => setMenuOpen(false)} className="py-3 text-sm font-semibold">Path Finder</Link>
            <Link to="/about" onClick={() => setMenuOpen(false)} className="py-3 text-sm font-semibold">About</Link>
            <Link to="/contact" onClick={() => setMenuOpen(false)} className="py-3 text-sm font-semibold">Contact</Link>
          </div>
          <div className="mt-4 grid grid-cols-2 gap-2">
            {!token && (
              <Link
                to="/register"
                onClick={() => setMenuOpen(false)}
                className="inline-flex h-10 items-center justify-center rounded-full border border-[var(--line)] text-sm font-bold text-[var(--ink)]"
              >
                Sign up
              </Link>
            )}
            <Link
              to={token ? dashboardPath : '/login'}
              onClick={() => setMenuOpen(false)}
              className={`inline-flex h-10 items-center justify-center rounded-full bg-[#FF6A2B] text-sm font-bold text-white ${token ? 'col-span-2' : ''}`}
            >
              {token ? dashboardLabel : 'Log in'}
            </Link>
          </div>
        </div>
      )}
    </header>
  )
}
