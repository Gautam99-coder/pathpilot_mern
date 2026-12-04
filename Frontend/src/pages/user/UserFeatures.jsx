import { Link } from 'react-router-dom'
import UserFooter from '../../components/user/UserFooter'
import UserNavbar from '../../components/user/UserNavbar'

const learningFeatures = [
  { icon: 'alt_route', title: 'Career roadmaps', text: 'Browse published paths and see the learning stages for each direction.', to: '/workspace/career-paths', action: 'Explore paths' },
  { icon: 'menu_book', title: 'Course material', text: 'Open the resources attached to a path and work through each stage at your own pace.', to: '/workspace/resources', action: 'Browse resources' },
  { icon: 'quiz', title: 'Knowledge checks', text: 'Try the quizzes included with learning stages and check your understanding as you go.', to: '/workspace/career-paths', action: 'Find a course' },
  { icon: 'query_stats', title: 'Progress tracking', text: 'Return to your enrolled paths to see completed stages and your next milestone.', to: '/workspace/career-mgmt', action: 'View my progress' },
  { icon: 'workspace_premium', title: 'Certificates', text: 'View available completion certificates linked to your learning.', to: '/workspace/certificates', action: 'View certificates' },
  { icon: 'school', title: 'Learn at your pace', text: 'Pick up where you left off and choose the next step that fits your goals.', to: '/workspace/home', action: 'Go to dashboard' },
]

export default function UserFeatures() {
  return (
    <div className="flex min-h-screen flex-col bg-background-light text-neutral-text-strong antialiased">
      <UserNavbar />
      <main className="flex-1">
        <section className="relative isolate overflow-hidden bg-[#0b1020] text-white">
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_78%_8%,rgba(112,71,235,.42),transparent_38%),linear-gradient(120deg,#0b1020,#191332_65%,#21114b)]" />
          <div className="relative mx-auto max-w-7xl px-6 py-16 md:px-10 md:py-24 lg:px-12 lg:py-28">
            <p className="text-xs font-bold uppercase tracking-[.2em] text-violet-200">Your learning space</p>
            <h1 className="mt-5 max-w-3xl text-5xl font-semibold leading-tight tracking-tight sm:text-6xl">Everything you need for your next step.</h1>
            <p className="mt-6 max-w-2xl text-base leading-7 text-white/75 sm:text-lg">Follow a roadmap, use its learning resources, check your knowledge, and keep track of your progress in one place.</p>
            <div className="mt-8 flex flex-wrap gap-3"><Link to="/workspace/career-paths" className="btn-primary">Explore career paths <span aria-hidden="true">→</span></Link><Link to="/workspace/career-mgmt" className="inline-flex items-center justify-center rounded-xl border border-white/30 px-5 py-3 font-semibold text-white transition hover:bg-white/10">My roadmaps</Link></div>
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-6 py-14 md:px-10 md:py-20 lg:px-12">
          <div className="max-w-2xl"><p className="text-xs font-bold uppercase tracking-[.18em] text-primary">Built around your journey</p><h2 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">Choose a direction, then keep moving.</h2><p className="mt-4 text-sm leading-7 text-neutral-text-subtle">Use the learning tools available on your account to find a path and make steady progress through its stages.</p></div>
          <div className="mt-9 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {learningFeatures.map((feature, index) => <article key={feature.title} className="group flex h-full flex-col rounded-2xl border border-neutral-border bg-white p-6 shadow-sm transition duration-300 hover:-translate-y-1 hover:border-primary/35 hover:shadow-xl sm:p-7">
              <div className="flex items-center justify-between"><span className="text-xs font-bold tracking-[.16em] text-primary">0{index + 1}</span><span className="flex h-11 w-11 items-center justify-center rounded-xl bg-violet-100 text-primary transition group-hover:rotate-3 group-hover:bg-primary group-hover:text-white"><span className="material-icons-round" aria-hidden="true">{feature.icon}</span></span></div>
              <h3 className="mt-6 text-xl font-semibold">{feature.title}</h3><p className="mt-3 flex-1 text-sm leading-6 text-neutral-text-subtle">{feature.text}</p>
              <Link to={feature.to} className="mt-5 inline-flex items-center gap-2 text-sm font-bold text-primary hover:underline">{feature.action}<span aria-hidden="true">→</span></Link>
            </article>)}
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-6 pb-14 md:px-10 md:pb-20 lg:px-12">
          <div className="flex flex-col justify-between gap-6 rounded-3xl bg-gradient-to-br from-[#0b1020] to-[#21114b] p-7 text-white sm:p-10 md:flex-row md:items-center">
            <div><p className="text-xs font-bold uppercase tracking-[.18em] text-violet-200">Ready when you are</p><h2 className="mt-3 text-3xl font-semibold">Pick your next learning step.</h2><p className="mt-3 max-w-xl text-sm leading-6 text-white/70">Browse the currently published paths and find a course that matches your interests.</p></div>
            <Link to="/workspace/career-paths" className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-white px-5 py-3 font-bold text-[#28125f] transition hover:bg-violet-100">Browse paths <span aria-hidden="true">→</span></Link>
          </div>
        </section>
      </main>
      <UserFooter />
    </div>
  )
}
