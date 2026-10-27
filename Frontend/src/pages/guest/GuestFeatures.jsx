import { Link } from 'react-router-dom'
import GuestNavbar from '../../components/guest/GuestNavbar'
import GuestFooter from '../../components/guest/GuestFooter'
import Reveal from '../../components/shared/Reveal'
import AmbientVideo from '../../components/shared/AmbientVideo'
import featuresVideo from '../../assets/PathPilot_promotional_video_prod.mp4'
import featuresPoster from '../../assets/pathpilot-features-poster.jpg'

const featureList = [
  { number: '01', icon: 'alt_route', title: 'Career roadmaps', copy: 'Explore published career paths and see the learning stages, skills, and resources attached to each one.', detail: 'Browse paths', to: '/guest/career-paths' },
  { number: '02', icon: 'menu_book', title: 'Learn in focused stages', copy: 'Open course phases, read the learning material, and follow links selected for that part of the journey.', detail: 'Explore learning paths', to: '/guest/career-paths' },
  { number: '03', icon: 'query_stats', title: 'Track progress and results', copy: 'Enroll in a path, mark phases complete, take quizzes, and see your progress and certificate eligibility.', detail: 'Sign in to continue', to: '/login' },
]

export default function GuestFeatures() {
  return (
    <div className="min-h-screen bg-background-light text-neutral-text-strong">
      <GuestNavbar />
      <main>
        <header className="relative isolate overflow-hidden bg-[#0b1020] text-white">
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_75%_15%,rgba(108,59,255,.33),transparent_38%),linear-gradient(130deg,#0b1020,#11152b_65%,#1b1040)]" />
          <div className="relative mx-auto max-w-7xl px-6 py-20 md:px-10 md:py-28 lg:px-12">
            <p className="flex items-center gap-3 text-xs font-bold uppercase tracking-[.2em] text-violet-200"><span className="h-px w-9 bg-fuchsia-400" />Built for a clearer next step</p>
            <h1 className="mt-5 max-w-4xl text-5xl font-semibold leading-[1.04] tracking-tight sm:text-6xl lg:text-7xl">A learning journey you can actually follow.</h1>
            <p className="mt-6 max-w-2xl text-base leading-7 text-white/70 sm:text-lg">PathPilot brings career routes, learning material, quizzes, and progress into one place, so you can focus on the next useful step.</p>
            <Link to="/guest/career-paths" className="btn-primary mt-8">Explore career paths <span aria-hidden="true">→</span></Link>
          </div>
        </header>

        <section className="mx-auto max-w-7xl px-6 py-14 md:px-10 md:py-20 lg:px-12">
          <div className="grid gap-10 lg:grid-cols-[.72fr_1.28fr] lg:items-center lg:gap-16">
            <div><p className="text-xs font-bold uppercase tracking-[.18em] text-primary">See the journey</p><h2 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">Learn, practice, and keep your progress in view.</h2><p className="mt-4 text-sm leading-7 text-slate-600">A glimpse into the focused learning environment behind PathPilot. The clip is muted and loads when this section is near the screen.</p></div>
            <Reveal>
              <div className="group relative aspect-video overflow-hidden rounded-3xl border border-slate-800 bg-[#0b1020] shadow-2xl shadow-violet-950/20">
                <AmbientVideo src={featuresVideo} poster={featuresPoster} lazy />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0b1020]/85 via-[#0b1020]/10 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 flex flex-wrap items-end justify-between gap-4 p-5 text-white sm:p-7">
                  <div><p className="text-[10px] font-bold uppercase tracking-[.2em] text-violet-200">Your next step</p><p className="mt-1 text-xl font-semibold sm:text-2xl">Make learning feel connected.</p></div>
                  <div className="flex gap-2" aria-label="Roadmaps, learning stages, and progress">
                    {['Roadmaps', 'Learn', 'Progress'].map((label, index) => <span key={label} className="animate-float-card rounded-xl border border-white/20 bg-white/10 px-3 py-2 text-xs font-semibold backdrop-blur" style={{ animationDelay: `${index * 180}ms` }}>{label}</span>)}
                  </div>
                </div>
              </div>
            </Reveal>
          </div>
        </section>

        <section className="border-y border-neutral-border bg-white">
          <div className="mx-auto max-w-7xl px-6 py-14 md:px-10 md:py-20 lg:px-12">
            <div className="max-w-2xl"><p className="text-xs font-bold uppercase tracking-[.18em] text-primary">The PathPilot experience</p><h2 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">Designed around what learners can do today.</h2></div>
            <div className="mt-9 grid gap-4 md:grid-cols-3">
              {featureList.map((feature, index) => <Reveal key={feature.number} delay={index * 80}><article className="group h-full rounded-2xl border border-slate-200 bg-slate-50 p-6 transition duration-300 hover:-translate-y-1 hover:border-violet-200 hover:bg-white hover:shadow-xl hover:shadow-violet-950/5 sm:p-7">
                <div className="flex items-center justify-between"><span className="text-xs font-bold tracking-[.16em] text-violet-500">{feature.number}</span><span className="flex h-11 w-11 items-center justify-center rounded-xl bg-violet-100 text-primary transition group-hover:rotate-3 group-hover:bg-primary group-hover:text-white"><span className="material-icons-round" aria-hidden="true">{feature.icon}</span></span></div>
                <h3 className="mt-6 text-xl font-semibold">{feature.title}</h3><p className="mt-3 min-h-20 text-sm leading-6 text-slate-600">{feature.copy}</p>
                <Link to={feature.to} className="mt-5 inline-flex items-center gap-2 text-sm font-bold text-primary hover:underline">{feature.detail}<span aria-hidden="true">→</span></Link>
              </article></Reveal>)}
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-6 py-14 md:px-10 md:py-20 lg:px-12">
          <div className="grid gap-8 rounded-3xl bg-gradient-to-br from-[#0b1020] to-[#21114b] p-7 text-white sm:p-10 lg:grid-cols-[1fr_auto] lg:items-center lg:p-12">
            <div><p className="text-xs font-bold uppercase tracking-[.18em] text-violet-200">Start with one next step</p><h2 className="mt-3 text-3xl font-semibold">Your path can begin today.</h2><p className="mt-3 max-w-xl text-sm leading-6 text-white/70">Browse the paths currently published in PathPilot and choose a direction that feels right for you.</p></div>
            <Link to="/guest/career-paths" className="inline-flex items-center justify-center gap-2 rounded-xl bg-white px-5 py-3 font-bold text-[#28125f] transition hover:bg-violet-100">Browse paths <span aria-hidden="true">→</span></Link>
          </div>
        </section>
      </main>
      <GuestFooter />
    </div>
  )
}
