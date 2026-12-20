import { Link } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import BrandLogo from './BrandLogo'
import { YouTubeLogo } from './PlatformIcons'

export default function AuthLayout({
  children,
  backTo = '/',
  backLabel = 'Back to PathPilot',
  heading,
  description,
  visualHeading = 'Learn anything. Build your career for free.',
  visualDescription = 'Explore curated YouTube playlists, official docs, personal study notes, and career roadmaps—all crediting original creators.'
}) {
  return (
    <main className="cerebral-mesh paper-grain grid min-h-screen text-[var(--ink)] lg:grid-cols-[1.05fr_0.95fr]">
      {/* Left Cerebral Multi-Color Dark Panel */}
      <aside className="cerebral-dark relative hidden flex-col justify-between overflow-hidden p-12 text-[#F4F1EA] lg:flex xl:p-16">
        <div className="relative z-10 flex items-center justify-between">
          <Link to="/" aria-label="PathPilot home">
            <BrandLogo textClassName="text-xl text-[#F4F1EA]" tagline />
          </Link>
          <Link
            to={backTo}
            className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3.5 py-1.5 text-xs font-semibold text-[#D5D9E4] transition hover:border-[#FF6A2B] hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.75} />
            {backLabel}
          </Link>
        </div>

        <div className="relative z-10 my-auto py-10">
          <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3.5 py-1.5 text-[11px] font-semibold text-white">
            <YouTubeLogo className="h-3.5 w-5" />
            <span>RESEARCH-BACKED FREE COURSES · CREATOR CREDITED</span>
          </div>

          <h1 className="mt-6 max-w-lg font-display text-5xl font-extrabold leading-[0.94] tracking-[-0.04em] text-[#F4F1EA]">
            {visualHeading}
          </h1>
          <p className="mt-5 max-w-md text-base leading-7 text-[#A8B0C4]">
            {visualDescription}
          </p>

          <div className="mt-10 grid grid-cols-3 gap-3 border-t border-white/10 pt-6 text-xs">
            <div className="rounded-2xl border border-white/10 bg-white/5 p-3.5">
              <p className="font-mono-label text-[#FF6A2B]">01</p>
              <p className="mt-1 font-bold text-white">YouTube &amp; Free Docs</p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/5 p-3.5">
              <p className="font-mono-label text-[#D7F36B]">02</p>
              <p className="mt-1 font-bold text-white">Personal Study Notes</p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/5 p-3.5">
              <p className="font-mono-label text-[#5B3DF0]">03</p>
              <p className="mt-1 font-bold text-white">AI Career Pilot</p>
            </div>
          </div>
        </div>

        <div className="relative z-10 flex items-center justify-between border-t border-white/10 pt-5 font-mono-label text-[10px] text-[#9EA5B8]">
          <span>BUILT BY GAUTAM THARU</span>
          <span>SECURE JWT + EMAIL OTP</span>
        </div>
      </aside>

      {/* Right Textured Form Surface */}
      <section className="flex flex-col justify-between px-6 py-8 sm:px-12 lg:px-16">
        <div className="flex items-center justify-between lg:hidden">
          <Link to="/" aria-label="PathPilot home">
            <BrandLogo textClassName="text-lg" />
          </Link>
          <Link to={backTo} className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--ink-soft)] hover:text-[#FF6A2B]">
            <ArrowLeft className="h-3.5 w-3.5" /> {backLabel}
          </Link>
        </div>

        <div className="mx-auto my-auto w-full max-w-md rounded-3xl border border-[var(--line)] bg-[var(--surface)]/95 p-7 shadow-[var(--shadow-raised)] backdrop-blur-md sm:p-9">
          <div className="flex items-center justify-between">
            <p className="font-mono-label text-[#5B3DF0]">PATHPILOT ACCOUNT</p>
            <span className="h-2 w-2 rounded-full bg-[#FF6A2B]" aria-hidden="true" />
          </div>
          <h2 className="mt-2 font-display text-3xl font-extrabold tracking-tight text-[var(--ink)] sm:text-4xl">
            {heading}
          </h2>
          <p className="mt-2 text-sm leading-6 text-[var(--ink-soft)]">
            {description}
          </p>
          <div className="mt-6 border-t border-[var(--line)] pt-6">
            {children}
          </div>
        </div>

        <p className="text-center font-mono-label text-[10px] text-[var(--ink-soft)] lg:text-left">
          ENCRYPTED PASSWORDS · EMAIL OTP VERIFICATION
        </p>
      </section>
    </main>
  )
}
