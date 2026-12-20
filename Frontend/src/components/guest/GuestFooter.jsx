import { Link } from 'react-router-dom'
import BrandLogo from '../shared/BrandLogo'
import { YouTubeLogo } from '../shared/PlatformIcons'

export default function GuestFooter() {
  const token = localStorage.getItem('token')
  const role = localStorage.getItem('userRole')
  const dashboardPath = role === 'admin' ? '/admin/dashboard' : '/workspace/home'

  return (
    <footer className="cerebral-dark overflow-hidden border-t border-white/10 text-[#F4F1EA]">
      <div className="mx-auto max-w-[1400px] px-6 pt-16 pb-8 md:px-10 lg:px-14">
        <div className="grid gap-10 border-b border-white/10 pb-12 lg:grid-cols-[1.6fr_1fr_1fr_1fr]">
          <div>
            <Link to="/" className="inline-flex items-center">
              <BrandLogo textClassName="text-xl text-[#F4F1EA]" tagline />
            </Link>
            <p className="mt-4 max-w-sm text-sm leading-6 text-[#A8B0C4]">
              Every great free course, YouTube lecture, and study website—researched from real learner experiences and organized into clear career roadmaps.
            </p>
            <div className="mt-4 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1.5 text-[11px] font-medium text-white/85">
              <YouTubeLogo className="h-3.5 w-5" />
              <span>100% Credit to Original Creators &amp; Educators</span>
            </div>
          </div>

          <div>
            <p className="font-mono-label text-[#D7F36B]">Explore</p>
            <nav aria-label="Footer explore" className="mt-4 flex flex-col gap-2.5 text-sm text-[#D5D9E4]">
              <Link className="transition hover:text-[#FF6A2B]" to="/career-paths">Career Roadmaps</Link>
              <Link className="transition hover:text-[#FF6A2B]" to="/path-finder">Path Finder</Link>
              <Link className="transition hover:text-[#FF6A2B]" to="/resources">Free Sources &amp; Videos</Link>
              <Link className="transition hover:text-[#FF6A2B]" to="/features">How It Works</Link>
            </nav>
          </div>

          <div>
            <p className="font-mono-label text-[#FF6A2B]">Platform</p>
            <nav aria-label="Footer company" className="mt-4 flex flex-col gap-2.5 text-sm text-[#D5D9E4]">
              <Link className="transition hover:text-[#FF6A2B]" to="/about">About &amp; Research</Link>
              <Link className="transition hover:text-[#FF6A2B]" to="/contact">Suggest a Creator / Course</Link>
              <Link className="transition hover:text-[#FF6A2B]" to="/features">Creator Credit Policy</Link>
            </nav>
          </div>

          <div>
            <p className="font-mono-label text-[#5B3DF0]">Account</p>
            <nav aria-label="Footer account" className="mt-4 flex flex-col gap-2.5 text-sm text-[#D5D9E4]">
              {token ? (
                <Link className="font-semibold text-[#D7F36B] hover:underline" to={dashboardPath}>
                  Open Workspace →
                </Link>
              ) : (
                <>
                  <Link className="transition hover:text-[#FF6A2B]" to="/login">Log in</Link>
                  <Link className="transition hover:text-[#FF6A2B]" to="/register">Create free account</Link>
                  <Link className="transition hover:text-[#FF6A2B]" to="/forgot-password">Reset password</Link>
                </>
              )}
            </nav>
          </div>
        </div>

        <div className="flex flex-col justify-between gap-2 pt-6 text-xs text-[#9EA5B8] sm:flex-row">
          <p>© {new Date().getFullYear()} PathPilot · Built by Gautam Tharu.</p>
          <p className="font-mono-label text-[10px] text-white/60">
            CURATED FROM REAL LEARNER EXPERIENCES · FULL CREATOR ATTRIBUTION
          </p>
        </div>
      </div>

      <div className="pointer-events-none select-none overflow-hidden px-4 pt-2" aria-hidden="true">
        <p className="-mb-[0.18em] bg-gradient-to-r from-white/10 via-[#FF6A2B]/25 to-[#5B3DF0]/25 bg-clip-text text-center font-display text-[clamp(4.5rem,18vw,16rem)] font-extrabold leading-[0.82] tracking-[-0.05em] text-transparent">
          PathPilot
        </p>
      </div>
    </footer>
  )
}
