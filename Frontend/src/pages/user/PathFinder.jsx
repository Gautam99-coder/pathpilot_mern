import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { ArrowRight, RotateCcw } from 'lucide-react'
import GuestNavbar from '../../components/guest/GuestNavbar'
import GuestFooter from '../../components/guest/GuestFooter'
import UserNavbar from '../../components/user/UserNavbar'
import UserFooter from '../../components/user/UserFooter'
import { Button, ProgressRoute, Tag } from '../../components/ui'

const QUESTIONS = [
  {
    step: '01',
    question: 'Which area feels most naturally interesting to you right now?',
    options: [
      { text: 'Building technology, software, or engineering systems', stream: 'Technology & Engineering', query: 'Engineering' },
      { text: 'Health, patient care, biology, or medical sciences', stream: 'Medical & Healthcare', query: 'Medical' },
      { text: 'Finance, accounting, markets, or business analysis', stream: 'Commerce & Finance', query: 'Commerce' },
      { text: 'Law, writing, psychology, design, or public service', stream: 'Arts & Humanities', query: 'Arts' }
    ]
  },
  {
    step: '02',
    question: 'How do you prefer to solve problems?',
    options: [
      { text: 'Hands-on building, coding, or designing prototypes', stream: 'Design & Creative', query: 'Design' },
      { text: 'Research, experiments, and structured analysis', stream: 'Science & Research', query: 'Science' },
      { text: 'Strategy, communication, and leading people', stream: 'Business & Management', query: 'Business' },
      { text: 'Structured exam preparation for public-sector roles', stream: 'Government Examinations', query: 'Government' }
    ]
  },
  {
    step: '03',
    question: 'What is your current stage?',
    options: [
      { text: 'Exploring options during high school (Class 9–12)', stream: '', query: '' },
      { text: 'Currently pursuing an undergraduate degree or diploma', stream: '', query: '' },
      { text: 'Graduated and deciding on specialization or exams', stream: '', query: '' },
      { text: 'Switching direction or upskilling while working', stream: '', query: '' }
    ]
  }
]

export default function PathFinder() {
  const { pathname } = useLocation()
  const isLoggedIn = Boolean(localStorage.getItem('token'))
  // The public Path Finder can be opened while signed in. Keep its public
  // navigation there; the workspace route already has the learner sidebar.
  const inWorkspace = pathname.startsWith('/workspace/')
  const Navbar = inWorkspace ? UserNavbar : GuestNavbar
  const Footer = inWorkspace ? UserFooter : GuestFooter

  const [stepIndex, setStepIndex] = useState(0)
  const [picks, setPicks] = useState([])

  const done = stepIndex >= QUESTIONS.length
  const current = QUESTIONS[stepIndex]
  const pct = Math.round((stepIndex / QUESTIONS.length) * 100)

  const choose = (option) => {
    setPicks((prev) => [...prev, option])
    setStepIndex((i) => i + 1)
  }

  const reset = () => {
    setPicks([])
    setStepIndex(0)
  }

  const streamCounts = picks.reduce((acc, p) => {
    if (p.stream) acc[p.stream] = (acc[p.stream] || 0) + 1
    return acc
  }, {})
  const topStreams = Object.entries(streamCounts).sort((a, b) => b[1] - a[1]).map(([name]) => name)
  const primaryStream = topStreams[0] || 'Technology & Engineering'
  const alternates = topStreams.slice(1, 3)

  return (
    <div className="cerebral-grid flex min-h-screen flex-col bg-[var(--paper)] text-[var(--ink)]">
      <Navbar />

      <section className="cerebral-dark border-b border-white/10 py-12 md:py-16">
        <div className="mx-auto max-w-6xl px-6 md:px-10">
          <p className="font-mono-label text-[#D7F36B]">INTERACTIVE COMPASS · 3-STEP CAREER CHECK</p>
          <h1 className="mt-3 font-display text-4xl font-extrabold tracking-tight text-white sm:text-5xl">
            Find your <span className="font-serif-accent font-normal text-[#FF6A2B]">right path.</span>
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-white/75 sm:text-base">
            Answer three quick questions about your curiosity, problem-solving style, and current stage—and get matched to real roadmaps and free resources.
          </p>
        </div>
      </section>

      <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-12 px-6 py-12 md:px-10 md:py-16">
        <div className="rounded-3xl border border-[var(--line)] bg-[var(--surface)] p-6 shadow-[var(--shadow-paper)] sm:p-10">
          <ProgressRoute
            percent={done ? 100 : pct}
            waypoints={QUESTIONS.length + 1}
            label={done ? 'ROUTE CALCULATED' : `WAYPOINT ${current.step} OF 0${QUESTIONS.length}`}
            className="mb-10"
          />

          {!done ? (
            <div key={stepIndex} className="hero-heading">
              <p className="font-mono-label text-[var(--signal)]">PATH FINDER · STEP {current.step}</p>
              <h2 className="mt-3 font-display text-[clamp(1.75rem,4vw,2.8rem)] font-bold leading-[1.06] tracking-[-0.03em] text-[var(--ink)]">
                {current.question}
              </h2>

              <div className="mt-8 divide-y divide-[var(--line)] border-y border-[var(--line)]">
                {current.options.map((option, idx) => (
                  <button
                    key={option.text}
                    type="button"
                    onClick={() => choose(option)}
                    className="group flex w-full cursor-pointer items-center justify-between gap-4 py-5 text-left transition-colors hover:text-[var(--signal)]"
                  >
                    <div className="flex items-baseline gap-4">
                      <span className="font-mono-label text-[var(--ink-soft)] group-hover:text-[var(--signal)]">
                        0{idx + 1}
                      </span>
                      <span className="font-sans text-base font-medium text-[var(--ink)] group-hover:text-[var(--signal)] sm:text-lg">
                        {option.text}
                      </span>
                    </div>
                    <ArrowRight className="h-5 w-5 shrink-0 text-[var(--line)] transition-transform group-hover:translate-x-1 group-hover:text-[var(--signal)]" strokeWidth={1.5} />
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="hero-heading">
              <Tag tone="signal">SUGGESTED DIRECTION</Tag>
              <h2 className="mt-4 font-display text-[clamp(2rem,4.5vw,3.2rem)] font-bold leading-[1.04] tracking-[-0.03em] text-[var(--ink)]">
                {primaryStream}
              </h2>
              <p className="mt-4 max-w-2xl text-base leading-7 text-[var(--ink-soft)]">
                Based on your answers, start exploring roadmaps and free resources in this stream. For deeper personalized guidance with qualifications and entrance exams, run AI Career Discovery.
              </p>

              {alternates.length > 0 && (
                <div className="mt-6 flex flex-wrap items-center gap-2">
                  <span className="font-mono-label text-[var(--ink-soft)]">ALSO CONSIDER:</span>
                  {alternates.map((alt) => <Tag key={alt}>{alt}</Tag>)}
                </div>
              )}

              <div className="mt-8 flex flex-wrap items-center gap-4">
                <Button
                  as={Link}
                  to={isLoggedIn ? '/workspace/discover' : '/register'}
                  variant="primary"
                  size="lg"
                  arrow
                >
                  {isLoggedIn ? 'Open AI Career Discovery' : 'Create account for AI Discovery'}
                </Button>
                <Button
                  as={Link}
                  to={`/career-paths?q=${encodeURIComponent(primaryStream.split('&')[0].trim())}`}
                  variant="secondary"
                  size="lg"
                >
                  Browse roadmaps
                </Button>
                <button
                  type="button"
                  onClick={reset}
                  className="inline-flex cursor-pointer items-center gap-1.5 px-2 py-2 text-sm font-medium text-[var(--ink-soft)] hover:text-[var(--ink)]"
                >
                  <RotateCcw className="h-4 w-4" strokeWidth={1.5} /> Start over
                </button>
              </div>
            </div>
          )}
        </div>

        {/* How PathFinder Works & How to Choose */}
        <section className="space-y-6">
          <div>
            <p className="font-mono-label text-[#5B3DF0]">HOW PATHFINDER WORKS</p>
            <h2 className="mt-1.5 font-display text-2xl font-extrabold tracking-tight text-[var(--ink)] sm:text-3xl">
              How you can find your path in 3 calm steps
            </h2>
          </div>

          <div className="grid gap-5 md:grid-cols-3">
            <div className="cerebral-card rounded-3xl border border-[#FF6A2B]/30 bg-[#FF6A2B]/10 p-6">
              <span className="font-display text-3xl font-extrabold text-[#FF6A2B]">01</span>
              <h3 className="mt-4 font-display text-lg font-extrabold text-[var(--ink)]">Pick your natural curiosity</h3>
              <p className="mt-2 text-sm leading-6 text-[var(--ink-soft)]">
                Start with what genuinely holds your attention—coding, healthcare, finance, law, design, or public service—without worrying about trends.
              </p>
            </div>
            <div className="cerebral-card rounded-3xl border border-[#5B3DF0]/30 bg-[#5B3DF0]/10 p-6">
              <span className="font-display text-3xl font-extrabold text-[#5B3DF0]">02</span>
              <h3 className="mt-4 font-display text-lg font-extrabold text-[var(--ink)]">Match how you solve problems</h3>
              <p className="mt-2 text-sm leading-6 text-[var(--ink-soft)]">
                We weigh whether you prefer hands-on building, research and experiments, strategy, or structured competitive exam preparation.
              </p>
            </div>
            <div className="cerebral-card rounded-3xl border border-[#1F9D6B]/30 bg-[#D7F36B]/25 p-6">
              <span className="font-display text-3xl font-extrabold text-[#1F9D6B]">03</span>
              <h3 className="mt-4 font-display text-lg font-extrabold text-[var(--ink)]">Start with verified free lessons</h3>
              <p className="mt-2 text-sm leading-6 text-[var(--ink-soft)]">
                Jump straight into curated roadmaps with verified YouTube playlists, official docs, study notes, and phase quizzes.
              </p>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  )
}
