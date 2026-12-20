import { Link } from 'react-router-dom'
import { Compass } from 'lucide-react'
import ThemeToggle from '../shared/ThemeToggle'
import { useInsideWorkspaceLayout } from './WorkspaceLayoutContext'

export default function UserNavbar() {
  const insideLayout = useInsideWorkspaceLayout()
  if (insideLayout) return null

  const userName = localStorage.getItem('userName') || 'Learner'
  const initials =
    userName
      .split(' ')
      .filter(Boolean)
      .map((part) => part[0])
      .join('')
      .slice(0, 2)
      .toUpperCase() || 'PP'

  return (
    <header className="sticky top-0 z-30 flex h-14 items-center justify-between gap-4 border-b border-[var(--line)] bg-[var(--paper)]/92 px-5 backdrop-blur-md md:px-8">
      <div className="flex items-center gap-3 text-xs text-[var(--ink-soft)]">
        <Compass className="h-4 w-4 text-[var(--signal)]" strokeWidth={1.5} aria-hidden="true" />
        <span className="font-mono-label">FLIGHT DECK · WORKSPACE</span>
      </div>

      <div className="flex items-center gap-2.5">
        <Link
          to="/workspace/plans"
          className="font-mono-label hidden rounded-full border border-[var(--line)] px-3 py-1 text-[10px] text-[var(--ink-soft)] transition hover:border-[var(--signal)] hover:text-[var(--signal)] sm:inline-flex"
        >
          Plans &amp; Usage
        </Link>
        <ThemeToggle className="h-8 w-8" />
        <Link
          to="/workspace/profile"
          aria-label="Profile"
          className="flex h-8 w-8 items-center justify-center rounded-full bg-[var(--ink)] text-[11px] font-semibold text-[var(--paper)] transition hover:bg-[var(--signal)] hover:text-[#0E1220]"
        >
          {initials}
        </Link>
      </div>
    </header>
  )
}
