import { Outlet, useLocation } from 'react-router-dom'
import { Compass } from 'lucide-react'
import { Link } from 'react-router-dom'
import UserSidebar from './UserSidebar'
import ThemeToggle from '../shared/ThemeToggle'
import { WorkspaceLayoutContext } from './WorkspaceLayoutContext'

export default function UserLayoutRoute() {
  const { pathname } = useLocation()
  const title = pathname.split('/').filter(Boolean).at(-1)?.replaceAll('-', ' ') || 'Workspace'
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
    <WorkspaceLayoutContext.Provider value={true}>
      <div className="cerebral-mesh paper-grain flex min-h-screen text-[var(--page-fg)]">
        <UserSidebar />
        <div className="flex min-w-0 flex-1 flex-col overflow-x-hidden">
          <div className="h-[3px] w-full bg-gradient-to-r from-[#FF6A2B] via-[#5B3DF0] to-[#D7F36B]" aria-hidden="true" />

          <header className="sticky top-0 z-30 flex h-[64px] items-center justify-between gap-4 border-b border-[var(--line)] bg-[var(--surface)]/92 px-5 backdrop-blur-xl md:px-9">
            <div className="flex min-w-0 items-center gap-3">
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-[#0E1220] text-[#D7F36B]">
                <Compass size={18} />
              </span>
              <div className="min-w-0">
                <p className="truncate font-display text-base font-extrabold capitalize">{title}</p>
                <p className="hidden font-mono-label text-[9px] text-[var(--ink-soft)] sm:block">
                  PATHPILOT · CEREBRAL LEARNING STUDIO
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              <Link
                to="/workspace/plans"
                className="font-mono-label hidden rounded-full border border-[var(--line)] bg-[var(--paper)] px-3.5 py-1.5 text-[10px] text-[var(--ink-soft)] transition hover:border-[#FF6A2B] hover:text-[#FF6A2B] sm:inline-flex"
              >
                Plans &amp; Usage
              </Link>
              <ThemeToggle className="h-9 w-9" />
              <Link
                to="/workspace/profile"
                aria-label="Profile"
                title={userName}
                className="flex h-9 w-9 items-center justify-center rounded-full bg-[#0E1220] text-xs font-extrabold text-[#D7F36B] transition hover:bg-[#FF6A2B] hover:text-white"
              >
                {initials}
              </Link>
            </div>
          </header>

          <Outlet />
        </div>
      </div>
    </WorkspaceLayoutContext.Provider>
  )
}
