import { apiFetch } from '@/api'
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import GuestNavbar from '../../components/guest/GuestNavbar'
import GuestFooter from '../../components/guest/GuestFooter'
import { Button, SectionHeader, Stat } from '../../components/ui'

export default function GuestAbout() {
  const [paths, setPaths] = useState([])

  useEffect(() => {
    const controller = new AbortController()
    apiFetch('/api/paths', { signal: controller.signal })
      .then((r) => (r.ok ? r.json() : []))
      .then((data) => {
        if (!controller.signal.aborted) setPaths(Array.isArray(data) ? data : [])
      })
      .catch(() => {})
    return () => controller.abort()
  }, [])

  const phases = paths.reduce((sum, p) => sum + (p.phases?.length || 0), 0)
  const questions = paths.reduce(
    (sum, p) => sum + (p.phases || []).reduce((s, ph) => s + (ph.quizzes?.length || 0), 0),
    0
  )

  return (
    <div className="pathpilot-graphic-bg pathpilot-watermark min-h-screen bg-[var(--paper)] text-[var(--ink)]">
      <GuestNavbar />

      <main>
        <section className="border-b border-[var(--line)] py-16 md:py-24">
          <div className="mx-auto max-w-[1280px] px-6 md:px-10">
            <SectionHeader
              kicker="ABOUT PATHPILOT"
              title="Make the next career step easier to"
              accentWord="see."
              description="PathPilot exists so students from every stream can move from scattered tabs to a calm, structured learning route."
            />
            <div className="mt-8 flex flex-wrap gap-3">
              <Button as={Link} to="/career-paths" variant="primary" size="lg" arrow>
                Explore roadmaps
              </Button>
              <Button as={Link} to="/contact" variant="secondary" size="lg">
                Suggest a course
              </Button>
            </div>
          </div>
        </section>

        {/* Creator / Developer Bio */}
        <section className="border-b border-[var(--line)] bg-[var(--surface)] py-16 md:py-20">
          <div className="mx-auto grid max-w-[1280px] gap-10 px-6 md:px-10 lg:grid-cols-[0.8fr_1.2fr]">
            <div>
              <p className="font-mono-label text-[var(--signal)]">CREATOR &amp; DEVELOPER</p>
              <h2 className="mt-2 font-display text-3xl font-extrabold text-[var(--ink)] sm:text-4xl">
                Gautam Tharu
              </h2>
              <p className="mt-2 text-sm font-medium text-[var(--ink-soft)]">
                Full-Stack MERN Developer &amp; Builder of PathPilot
              </p>
            </div>
            <div className="space-y-4 text-base leading-7 text-[var(--ink-soft)]">
              <p>
                Hi, I&apos;m <strong className="text-[var(--ink)]">Gautam Tharu</strong>. I built PathPilot to solve a real problem students face every day: wasting weeks jumping between random videos and confusing advice without knowing what actually matters for their field.
              </p>
              <p>
                PathPilot curates free, verified courses and videos from YouTube and official educational platforms—giving full credit to original creators—and pairs them with stage quizzes, AI guidance, and a supportive student community across Medical, Commerce, Law, Design, Science, Government Exams, and Tech.
              </p>
            </div>
          </div>
        </section>

        <section className="bg-[var(--paper-2)] py-16 md:py-20">
          <div className="mx-auto max-w-[1280px] px-6 md:px-10">
            <p className="font-mono-label mb-8 text-[var(--signal)]">LIVE CATALOG NUMBERS</p>
            <div className="grid divide-y divide-[var(--line)] border-y border-[var(--line)] sm:grid-cols-3 sm:divide-x sm:divide-y-0">
              <Stat value={paths.length} label="Published Roadmaps" className="py-6 sm:pr-8" />
              <Stat value={phases} label="Structured Phases" className="py-6 sm:px-8" accent />
              <Stat value={questions} label="Quiz Questions" className="py-6 sm:pl-8" />
            </div>
          </div>
        </section>
      </main>

      <GuestFooter />
    </div>
  )
}
