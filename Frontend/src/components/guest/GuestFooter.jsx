import { Link } from 'react-router-dom'
import BrandLogo from '../shared/BrandLogo'

export default function GuestFooter() {
  return (
    <footer className="border-t border-white/10 bg-[#0b1020] text-white">
      <div className="mx-auto grid max-w-7xl gap-10 px-6 py-12 md:grid-cols-[1fr_auto] md:items-end md:px-10 lg:px-12">
        <div>
          <Link to="/guest/home" className="inline-flex items-center"><BrandLogo textClassName="text-lg text-white" tagline /></Link>
          <p className="mt-4 max-w-md text-sm leading-6 text-white/65">A clear way to find your direction, build practical skills, and see how far you have come.</p>
        </div>
        <nav aria-label="Footer navigation" className="flex flex-wrap gap-x-6 gap-y-3 text-sm text-white/70">
          <Link className="transition hover:text-violet-300" to="/guest/career-paths">Roadmaps</Link>
          <Link className="transition hover:text-violet-300" to="/guest/features">Features</Link>
          <Link className="transition hover:text-violet-300" to="/guest/resources">Resources</Link>
          <Link className="transition hover:text-violet-300" to="/guest/about">About</Link>
          <Link className="transition hover:text-violet-300" to="/guest/contact">Contact</Link>
        </nav>
        <p className="border-t border-white/10 pt-5 text-xs text-white/50 md:col-span-2">© {new Date().getFullYear()} PathPilot · Your Path. Your Pace. Real Progress.</p>
      </div>
    </footer>
  )
}
