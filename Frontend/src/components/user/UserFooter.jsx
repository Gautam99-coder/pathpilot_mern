import { Link } from 'react-router-dom'
import BrandLogo from '../shared/BrandLogo'

export default function UserFooter() {
  return (
    <footer className="mt-auto border-t border-[var(--line)] bg-[var(--surface)] px-5 py-5 text-xs text-[var(--ink-soft)] md:px-8">
      <div className="mx-auto flex max-w-7xl flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <Link to="/workspace/home" aria-label="PathPilot workspace home"><BrandLogo textClassName="text-sm" /></Link>
          <span className="hidden h-5 w-px bg-[var(--line)] sm:block" aria-hidden="true" />
          <span className="font-mono-label text-[9px]">© {new Date().getFullYear()} PathPilot</span>
        </div>
        <nav aria-label="Workspace footer" className="flex flex-wrap items-center gap-x-5 gap-y-2">
          <Link to="/workspace/career-paths" className="transition hover:text-[var(--signal)]">Explore careers</Link>
          <Link to="/workspace/resources" className="transition hover:text-[var(--signal)]">Resources</Link>
          <Link to="/workspace/certificates" className="transition hover:text-[var(--signal)]">Certificates</Link>
          <Link to="/workspace/contact" className="transition hover:text-[var(--signal)]">Suggest a course</Link>
          <Link to="/workspace/settings" className="transition hover:text-[var(--signal)]">Settings</Link>
        </nav>
      </div>
    </footer>
  )
}
