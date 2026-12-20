import { Link } from 'react-router-dom'
import GuestNavbar from '../../components/guest/GuestNavbar'
import GuestFooter from '../../components/guest/GuestFooter'
import AmbientVideo from '../../components/shared/AmbientVideo'
import featuresVideo from '../../assets/PathPilot_promotional_video_prod.mp4'
import featuresPoster from '../../assets/pathpilot-features-poster.jpg'
import { Button, SectionHeader } from '../../components/ui'

const STEPS = [
  { num: '01', title: 'Discover across streams', copy: 'Start with a short profile and explore career options with qualifications, skills, and progression notes.' },
  { num: '02', title: 'Follow sequenced phases', copy: 'Each roadmap pairs curated videos, official links, reading material, and practical activities in order.' },
  { num: '03', title: 'Track & verify progress', copy: 'Take stage quizzes to confirm understanding and export a clean PDF certificate when eligible.' }
]

export default function GuestFeatures() {
  return (
    <div className="min-h-screen bg-[var(--paper)] text-[var(--ink)]">
      <GuestNavbar />

      <main>
        <section className="paper-grain border-b border-[var(--line)] bg-[var(--paper)] py-20 md:py-28">
          <div className="mx-auto max-w-[1400px] px-6 md:px-10 lg:px-14">
            <SectionHeader
              kicker="HOW IT WORKS"
              title="A learning route you can actually"
              accentWord="finish."
              description="Structured roadmaps, curated free resources, AI guidance, and verifiable stage quizzes in one calm workspace."
            />
            <Button as={Link} to="/career-paths" variant="primary" size="lg" arrow className="mt-8">
              Explore roadmaps
            </Button>
          </div>
        </section>

        <section className="border-b border-[var(--line)] bg-[var(--surface)] py-16 md:py-24">
          <div className="mx-auto max-w-[1400px] px-6 md:px-10 lg:px-14">
            <div className="overflow-hidden rounded-[10px] border border-[var(--line)] bg-[#0E1220] shadow-[var(--shadow-raised)]">
              <div className="flex items-center gap-2 border-b border-[#28304C] px-4 py-2.5">
                <span className="h-2.5 w-2.5 rounded-full bg-[#FF6A2B]" />
                <span className="h-2.5 w-2.5 rounded-full bg-[#28304C]" />
                <span className="h-2.5 w-2.5 rounded-full bg-[#28304C]" />
                <span className="font-mono-label ml-3 text-[10px] text-[#9EA5B8]">PATHPILOT · WORKSPACE PREVIEW</span>
              </div>
              <div className="relative aspect-video">
                <AmbientVideo src={featuresVideo} poster={featuresPoster} lazy />
              </div>
            </div>

            <div className="mt-16 grid gap-10 border-t border-[var(--line)] pt-12 md:grid-cols-3">
              {STEPS.map((step) => (
                <div key={step.num}>
                  <span className="numeral-outline text-5xl">{step.num}</span>
                  <h2 className="mt-4 font-display text-2xl font-bold text-[var(--ink)]">{step.title}</h2>
                  <p className="mt-2 text-sm leading-6 text-[var(--ink-soft)]">{step.copy}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>

      <GuestFooter />
    </div>
  )
}
