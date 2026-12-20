import { Link } from 'react-router-dom'
import UserFooter from '../../components/user/UserFooter'
import UserNavbar from '../../components/user/UserNavbar'

const learningFeatures = [
  { icon: 'alt_route', title: 'Career roadmaps', text: 'Browse published paths and see the learning stages for each direction.', to: '/workspace/career-paths', action: 'Explore paths' },
  { icon: 'menu_book', title: 'Course material', text: 'Open curated YouTube lessons and PDF notes attached to each stage.', to: '/workspace/resources', action: 'Browse resources' },
  { icon: 'quiz', title: 'Knowledge checks', text: 'Take the stage quizzes and verify your understanding as you go.', to: '/workspace/career-paths', action: 'Find a course' },
  { icon: 'query_stats', title: 'Progress tracking', text: 'Return to your enrolled paths to see completed stages and your next milestone.', to: '/workspace/career-mgmt', action: 'View my progress' },
  { icon: 'workspace_premium', title: 'Certificates', text: 'Download completion certificates earned from your roadmap quizzes.', to: '/workspace/certificates', action: 'View certificates' },
  { icon: 'lightbulb', title: 'Course suggestions', text: 'Request new skills or topics directly for the PathPilot team to review.', to: '/workspace/contact', action: 'Suggest a course' },
]

export default function UserFeatures() {
  return (
    <div className="flex min-h-screen flex-col bg-[var(--page-bg)] text-[var(--page-fg)] antialiased">
      <UserNavbar />
      <main className="flex-1">
        <section className="border-b border-white/10 bg-[#0d1221] text-white">
          <div className="mx-auto max-w-7xl px-6 py-16 md:px-10 md:py-24 lg:px-12">
            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#f0a896]">Your Learning Space</p>
            <h1 className="hero-heading mt-4 max-w-3xl font-heading text-4xl font-semibold leading-tight tracking-tight sm:text-6xl">
              Everything you need for your next step.
            </h1>
            <p className="mt-5 max-w-2xl text-base leading-7 text-white/75">
              Follow a roadmap, watch curated lessons, review PDF guides, check your knowledge, and track your progress in one place.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to="/workspace/career-paths" className="btn-primary">
                Explore career paths <span aria-hidden="true">→</span>
              </Link>
              <Link to="/workspace/career-mgmt" className="inline-flex items-center justify-center rounded-lg border border-white/25 px-5 py-3 text-sm font-semibold text-white transition hover:bg-white/10">
                My roadmaps
              </Link>
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-6 py-14 md:px-10 lg:px-12">
          <div className="max-w-2xl">
            <p className="editorial-kicker">Workspace Capabilities</p>
            <h2 className="mt-2 font-heading text-3xl font-semibold tracking-tight sm:text-4xl">
              Choose a direction, then keep moving.
            </h2>
          </div>

          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {learningFeatures.map((feature, index) => (
              <article key={feature.title} className="path-card flex flex-col justify-between rounded-xl border border-[var(--page-border)] bg-[var(--page-card)] p-6">
                <div>
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs font-bold text-clay">0{index + 1}</span>
                    <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-sage text-primary">
                      <span className="material-icons-round text-xl" aria-hidden="true">{feature.icon}</span>
                    </span>
                  </div>
                  <h3 className="mt-5 font-heading text-xl font-semibold">{feature.title}</h3>
                  <p className="mt-2 text-sm leading-6 text-[var(--page-subtle)]">{feature.text}</p>
                </div>
                <Link to={feature.to} className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-primary hover:underline">
                  {feature.action} <span aria-hidden="true">→</span>
                </Link>
              </article>
            ))}
          </div>
        </section>
      </main>
      <UserFooter />
    </div>
  )
}
