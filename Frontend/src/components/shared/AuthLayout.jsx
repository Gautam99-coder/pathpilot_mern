import { Link } from 'react-router-dom'
import BrandLogo from './BrandLogo'
import authPoster from '../../assets/pathpilot-home-poster.jpg'

export default function AuthLayout({ children, backTo = '/guest/home', backLabel = 'Back to home', heading, description, visualHeading = 'Your next chapter starts here.', visualDescription = 'Choose a direction, build practical skills, and make progress at your own pace.' }) {
  return (
    <main className="min-h-screen bg-slate-50 text-slate-950">
      <div className="mx-auto max-w-7xl px-4 pt-4 sm:px-6 lg:px-10">
        <Link to={backTo} className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-700 shadow-sm transition hover:border-primary/40 hover:text-primary focus-visible:outline-primary" aria-label={backLabel}>
          <span aria-hidden="true">←</span><span>{backLabel}</span>
        </Link>
      </div>
      <div className="mx-auto grid max-w-7xl gap-5 px-4 pb-8 pt-5 sm:px-6 lg:grid-cols-[1fr_.88fr] lg:gap-8 lg:px-10 lg:pb-10 lg:pt-5">
        <aside className="relative hidden min-h-[680px] overflow-hidden rounded-[2rem] bg-[#0b1020] p-10 text-white lg:flex lg:flex-col lg:justify-between xl:p-14">
          <img src={authPoster} alt="" className="absolute inset-0 h-full w-full object-cover opacity-45" />
          <div className="absolute inset-0 bg-gradient-to-br from-[#0b1020]/95 via-[#0b1020]/55 to-violet-950/35" />
          <div className="relative z-10"><BrandLogo textClassName="text-2xl" tagline /></div>
          <div className="relative z-10 max-w-xl">
            <p className="mb-4 text-xs font-bold uppercase tracking-[.22em] text-violet-200">Your Path · Your Pace · Real Progress</p>
            <h1 className="text-5xl font-semibold leading-[1.05] tracking-tight xl:text-6xl">{visualHeading}</h1>
            <p className="mt-6 max-w-lg text-lg leading-8 text-white/75">{visualDescription}</p>
          </div>
          <div className="relative z-10 flex items-center gap-3 text-sm text-white/70"><span className="h-px w-10 bg-violet-300"/>Learn with a clear next step.</div>
        </aside>
        <section className="flex min-h-[calc(100vh-7rem)] items-center justify-center rounded-[2rem] border border-slate-200 bg-white px-5 py-10 shadow-xl shadow-slate-900/5 sm:px-10 lg:min-h-[680px] lg:px-12">
          <div className="w-full max-w-md">
            <div className="mb-8 lg:hidden"><BrandLogo textClassName="text-xl" tagline /></div>
            <p className="text-xs font-bold uppercase tracking-[.2em] text-primary">PathPilot account</p>
            <h2 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">{heading}</h2>
            <p className="mt-3 text-sm leading-6 text-slate-600">{description}</p>
            <div className="mt-8">{children}</div>
          </div>
        </section>
      </div>
    </main>
  )
}
