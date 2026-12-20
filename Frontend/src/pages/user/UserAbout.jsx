import UserNavbar from '../../components/user/UserNavbar'
import { Link } from 'react-router-dom'
import UserFooter from '../../components/user/UserFooter'

const stats = [
  { value: 'Curated', label: 'Team-Built Roadmaps' },
  { value: 'YouTube', label: 'Selected Video Lessons' },
  { value: 'PDFs', label: 'Downloadable Study Notes' },
  { value: 'Quizzes', label: 'Stage Knowledge Checks' },
]

export default function UserAbout() {
  return (
    <div className="flex min-h-screen flex-col bg-[var(--page-bg)] text-[var(--page-fg)] antialiased">
      <UserNavbar />

      <section className="border-b border-white/10 bg-[#0d1221] px-6 py-20 text-white md:px-10 lg:px-12">
        <div className="mx-auto max-w-5xl">
          <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#f0a896]">About PathPilot</p>
          <h1 className="hero-heading mt-4 font-heading text-4xl font-semibold leading-[1.06] tracking-tight sm:text-6xl">
            From scattered tutorials to structured capability.
          </h1>
          <p className="mt-6 max-w-2xl text-base leading-7 text-white/75">
            PathPilot is built to give learners a clear sequence: curated career roadmaps, selected video lessons, PDF study guides, and stage quizzes in one place.
          </p>
        </div>
      </section>

      <main className="mx-auto w-full max-w-7xl flex-1 px-6 py-14 md:px-10 lg:px-12">
        <div className="grid divide-y divide-[var(--page-border)] rounded-xl border border-[var(--page-border)] bg-[var(--page-card)] sm:grid-cols-2 sm:divide-x sm:divide-y-0 lg:grid-cols-4">
          {stats.map((s, i) => (
            <div key={i} className="p-7">
              <p className="font-heading text-3xl font-semibold text-primary">{s.value}</p>
              <p className="mt-2 text-xs font-semibold uppercase tracking-[0.14em] text-[var(--page-subtle)]">{s.label}</p>
            </div>
          ))}
        </div>

        <section className="mt-14 grid gap-8 rounded-2xl bg-[#0d1221] p-8 text-white sm:p-12 md:grid-cols-[1fr_auto] md:items-center">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#f0a896]">Keep Learning</p>
            <h2 className="mt-2 font-heading text-3xl font-semibold">Ready for your next stage?</h2>
            <p className="mt-2 max-w-xl text-sm text-white/75">
              Browse available career roadmaps or suggest a new course topic for our curriculum team.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link to="/workspace/career-paths" className="btn-primary">Explore Paths →</Link>
            <Link to="/workspace/contact" className="inline-flex items-center justify-center rounded-lg border border-white/25 px-5 py-3 text-sm font-semibold text-white hover:bg-white/10">
              Suggest a Course
            </Link>
          </div>
        </section>
      </main>

      <UserFooter />
    </div>
  )
}
