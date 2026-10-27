import { apiFetch } from '@/api';
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import GuestNavbar from '../../components/guest/GuestNavbar'
import GuestFooter from '../../components/guest/GuestFooter'
import Reveal from '../../components/shared/Reveal'
import AmbientVideo from '../../components/shared/AmbientVideo'
import heroVideo from '../../assets/PathPilot_brand_intro_video.mp4'
import heroPoster from '../../assets/pathpilot-home-poster.jpg'

const steps = [
  { label: 'Discover', detail: 'Choose a direction that fits', icon: 'explore' },
  { label: 'Learn', detail: 'Build the foundations', icon: 'menu_book' },
  { label: 'Practice', detail: 'Apply what you know', icon: 'draw' },
  { label: 'Build', detail: 'Make work that matters', icon: 'construction' },
  { label: 'Achieve', detail: 'Move into your next role', icon: 'flag' },
]

export default function GuestHome() {
  const [paths, setPaths] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    const controller = new AbortController()
    apiFetch('/api/paths', { signal: controller.signal })
      .then(async response => {
        if (!response.ok) throw new Error('Career roadmaps are unavailable right now.')
        return response.json()
      })
      .then(data => setPaths(Array.isArray(data) ? data : []))
      .catch(fetchError => { if (fetchError.name !== 'AbortError') setError(fetchError.message) })
      .finally(() => { if (!controller.signal.aborted) setLoading(false) })
    return () => controller.abort()
  }, [attempt])

  const retryPaths = () => {
    setLoading(true)
    setError('')
    setAttempt(value => value + 1)
  }

  return (
    <div className="min-h-screen bg-background-light text-neutral-text-strong">
      <GuestNavbar />
      <main>
        <section className="relative isolate overflow-hidden border-b border-white/10 bg-[#0b1020]">
          <AmbientVideo src={heroVideo} poster={heroPoster} className="-z-10" />
          <div className="pointer-events-none absolute inset-0 z-0 bg-[linear-gradient(90deg,rgba(11,16,32,.94)_0%,rgba(11,16,32,.76)_48%,rgba(11,16,32,.45)_100%)]" />
          <div className="pointer-events-none absolute inset-0 z-0 bg-gradient-to-t from-[#0b1020]/55 via-transparent to-[#0b1020]/20" />
          <div className="relative z-10 mx-auto grid max-w-7xl items-center gap-14 px-6 py-16 md:px-10 md:py-24 lg:grid-cols-[1.05fr_.95fr] lg:px-12 lg:py-28">
            <div className="max-w-2xl">
              <p className="mb-6 flex items-center gap-3 text-xs font-bold uppercase tracking-[.2em] text-violet-200"><span className="h-px w-9 bg-fuchsia-400" />Your Path · Your Pace · Real Progress</p>
              <h1 className="hero-heading max-w-xl text-5xl font-semibold leading-[1.02] tracking-tight text-white sm:text-6xl lg:text-7xl">Your career roadmap starts here.</h1>
              <p className="mt-7 max-w-xl text-base leading-7 text-white/80 sm:text-lg">
                Learn, build, and grow with focused roadmaps, practical learning materials, and progress you can see.
              </p>
              <form action="/guest/career-paths" className="mt-8 flex max-w-xl flex-col gap-2 rounded-2xl border border-white/25 bg-white p-2 shadow-xl sm:flex-row">
                <label className="flex min-w-0 flex-1 items-center gap-3 px-3">
                  <span className="material-icons-round text-xl text-neutral-text-subtle" aria-hidden="true">search</span>
                  <input name="q" className="min-w-0 flex-1 bg-transparent py-2 text-sm outline-none placeholder:text-neutral-text-subtle" placeholder="What would you like to become?" aria-label="Career goal" />
                </label>
                <button className="rounded bg-primary px-5 py-3 text-sm font-semibold text-white transition hover:bg-primary-dark" type="submit">Find my path <span aria-hidden="true">→</span></button>
              </form>
              <div className="mt-5 flex flex-wrap gap-x-6 gap-y-3 text-sm font-semibold">
                <Link className="text-violet-200 hover:text-white hover:underline" to="/guest/career-paths">Explore roadmaps <span aria-hidden="true">↗</span></Link>
                <Link className="text-white/75 hover:text-white" to="/guest/features">Explore how it works <span aria-hidden="true">↗</span></Link>
              </div>
              <p className="mt-4 text-xs font-medium tracking-wide text-white/65">A clear next step for the future you want.</p>
            </div>

            <div className="relative mx-auto w-full max-w-xl lg:ml-auto">
              <div className="absolute -right-4 -top-5 h-28 w-28 rounded-full bg-violet-400/50 blur-3xl" />
              <div className="relative rounded-3xl border border-white/70 bg-white/95 p-6 shadow-2xl shadow-black/20 backdrop-blur sm:p-9">
                <div className="flex items-start justify-between gap-4 border-b border-neutral-border pb-5">
                  <div><p className="text-xs font-semibold uppercase tracking-[.16em] text-neutral-text-subtle">A learning journey</p><h2 className="mt-2 text-2xl font-medium">From curious to career-ready</h2></div>
                  <span className="material-icons-round text-3xl text-clay" aria-hidden="true">explore</span>
                </div>
                <ol className="mt-6 space-y-0">
                  {steps.map((step, index) => (
                    <li className="atlas-step relative flex gap-4 pb-6 last:pb-0" key={step.label} style={{ '--step-delay': `${index * 100}ms` }}>
                      {index < steps.length - 1 && <span className="atlas-route-line absolute left-[19px] top-10 h-[calc(100%-1.7rem)] border-l border-dashed border-primary/35" aria-hidden="true" />}
                      <span className={`relative z-10 flex h-10 w-10 shrink-0 items-center justify-center border ${index === 0 ? 'border-primary bg-primary text-white' : 'border-neutral-border bg-background-light text-primary'}`}><span className="material-icons-round text-lg" aria-hidden="true">{step.icon}</span></span>
                      <div className="flex flex-1 items-center justify-between gap-3 border-b border-neutral-border pb-5 last:border-0">
                        <div><h3 className="font-semibold">{step.label}</h3><p className="mt-1 text-sm text-neutral-text-subtle">{step.detail}</p></div>
                        <span className="text-xs font-medium text-neutral-text-subtle">0{index + 1}</span>
                      </div>
                    </li>
                  ))}
                </ol>
                <div className="mt-5 flex items-center justify-between border-t border-neutral-border pt-4 text-xs text-neutral-text-subtle"><span>One step at a time</span><span className="font-semibold text-primary">Your pace, your path</span></div>
              </div>
              <div className="absolute -bottom-5 -left-4 hidden border border-neutral-border bg-sage px-4 py-3 text-sm font-medium text-primary sm:block">A map for what comes next.</div>
            </div>
          </div>
        </section>

        <Reveal><section className="mx-auto max-w-7xl px-6 py-16 md:px-10 md:py-20 lg:px-12">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div><p className="text-xs font-semibold uppercase tracking-[.16em] text-clay">Choose a direction</p><h2 className="mt-2 text-3xl font-medium sm:text-4xl">Popular career paths</h2><p className="mt-2 text-sm text-neutral-text-subtle">Explore a starting point. Your roadmap can change as you do.</p></div>
            <Link className="text-sm font-semibold text-primary hover:underline" to="/guest/career-paths">View all roadmaps <span aria-hidden="true">→</span></Link>
          </div>
          {loading ? <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4" aria-label="Loading career roadmaps" aria-busy="true">{[0, 1, 2, 3].map(index => <div key={index} className="border border-neutral-border bg-white p-4"><div className="skeleton h-32"/><div className="skeleton mt-4 h-5 w-2/3"/><div className="skeleton mt-3 h-4 w-1/2"/></div>)}</div> : error ? <div className="mt-8 border border-neutral-border bg-white p-6" role="alert"><p className="text-sm text-neutral-text-subtle">{error}</p><button type="button" onClick={retryPaths} className="mt-3 text-sm font-semibold text-primary hover:underline">Try again</button></div> : paths.length ? <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {paths.slice(0, 4).map((path, index) => (
              <Link to={path._id ? `/guest/roadmap/${path._id}` : '/guest/career-paths'} key={path._id || path.title} className="path-card group border border-neutral-border bg-white">
                <div className="flex h-36 items-center justify-center overflow-hidden bg-sage/40 p-3">{path.image ? <img src={path.image} alt="" className="h-full w-full object-contain mix-blend-multiply transition-transform duration-300 group-hover:scale-105" loading="lazy" /> : <span className="material-icons-round text-4xl text-primary/60" aria-hidden="true">alt_route</span>}</div>
                <div className="p-5"><div className="flex items-center justify-between gap-2"><span className="text-[10px] font-semibold uppercase tracking-[.14em] text-clay">{path.category || 'Career path'}</span><span className="text-xs text-neutral-text-subtle">0{index + 1}</span></div><h3 className="mt-2 text-xl font-medium leading-tight">{path.title}</h3><p className="mt-3 text-xs text-neutral-text-subtle">{path.phases?.length ? `${path.phases.length} learning stages` : 'Explore this career route'}</p><span className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-primary">Explore route <span aria-hidden="true">→</span></span></div>
              </Link>
            ))}
          </div> : <div className="mt-8 border border-neutral-border bg-white px-6 py-10"><p className="font-medium">No roadmaps have been published yet.</p><p className="mt-2 text-sm text-neutral-text-subtle">Try the career finder to explore your interests, or check back when new routes are available.</p><Link to="/path-finder" className="mt-4 inline-flex text-sm font-semibold text-primary hover:underline">Open career finder →</Link></div>}
        </section></Reveal>

        <Reveal><section className="border-y border-neutral-border bg-white">
          <div className="mx-auto grid max-w-7xl gap-10 px-6 py-14 md:px-10 lg:grid-cols-[.7fr_1.3fr] lg:px-12 lg:py-16">
            <div><p className="text-xs font-semibold uppercase tracking-[.16em] text-clay">Shared knowledge, stronger journeys</p><h2 className="mt-3 max-w-sm text-3xl font-medium sm:text-4xl">A place for knowledge worth passing on.</h2><p className="mt-4 max-w-md text-sm leading-6 text-neutral-text-subtle">Explore the kinds of notes, project work, and references learners can collect in one shared library.</p><Link to="/guest/resources" className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-primary">Visit the library <span aria-hidden="true">→</span></Link></div>
            <div className="border-y border-neutral-border">
              {[
                ['PDF NOTES', 'Study guides and revision notes'],
                ['PROJECTS', 'Reports, code, and work in progress'],
                ['REFERENCES', 'External tutorials and useful links'],
              ].map(([kind, title]) => <Link to="/guest/resources" key={kind} className="group flex items-center justify-between gap-3 border-b border-neutral-border py-5 last:border-0"><div><p className="text-[10px] font-semibold tracking-[.16em] text-clay">{kind}</p><h3 className="mt-1 text-lg font-medium group-hover:text-primary">{title}</h3></div><span className="text-sm text-neutral-text-subtle" aria-hidden="true">↗</span></Link>)}
            </div>
          </div>
        </section></Reveal>

        <Reveal><section className="mx-auto max-w-7xl px-6 py-16 md:px-10 lg:px-12">
          <div className="grid gap-8 border-l-2 border-clay pl-6 md:grid-cols-[.7fr_1.3fr] md:items-end md:gap-14 md:pl-8">
            <div><p className="text-xs font-semibold uppercase tracking-[.16em] text-clay">A steady way forward</p><h2 className="mt-3 text-3xl font-medium sm:text-4xl">Turn a big goal into your next small step.</h2></div>
            <div className="grid gap-6 sm:grid-cols-3">
              {[
                ['01', 'Find direction', 'Compare career paths and see what each one asks of you.'],
                ['02', 'Follow the route', 'Learn in stages with skills, practice, and useful references.'],
                ['03', 'Build together', 'Share what you discover and keep moving with other learners.'],
              ].map(([number, title, copy]) => <div key={number}><p className="text-xs font-semibold text-clay">{number}</p><h3 className="mt-2 text-lg font-semibold">{title}</h3><p className="mt-2 text-sm leading-6 text-neutral-text-subtle">{copy}</p></div>)}
            </div>
          </div>
        </section></Reveal>
      </main>
      <GuestFooter />
    </div>
  )
}
