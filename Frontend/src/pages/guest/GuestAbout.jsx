import { apiFetch } from '@/api';
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import GuestNavbar from '../../components/guest/GuestNavbar'
import GuestFooter from '../../components/guest/GuestFooter'
import Reveal from '../../components/shared/Reveal'

export default function GuestAbout() {
  const [paths, setPaths] = useState([])

  useEffect(() => {
    const controller = new AbortController()
    apiFetch('/api/paths', { signal: controller.signal })
      .then(response => response.ok ? response.json() : [])
      .then(data => { if (!controller.signal.aborted) setPaths(Array.isArray(data) ? data : []) })
      .catch(() => { if (!controller.signal.aborted) setPaths([]) })
    return () => controller.abort()
  }, [])

  const phases = paths.reduce((sum, path) => sum + (path.phases?.length || 0), 0)
  const questions = paths.reduce((sum, path) => sum + (path.phases || []).reduce((phaseSum, phase) => phaseSum + (phase.quizzes?.length || 0), 0), 0)

  return <div className="min-h-screen bg-background-light text-neutral-text-strong">
    <GuestNavbar />
    <main>
      <section className="relative isolate overflow-hidden bg-[#0b1020] text-white">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_80%_10%,rgba(108,59,255,.35),transparent_38%),linear-gradient(135deg,#0b1020,#17132e)]" />
        <div className="relative mx-auto max-w-7xl px-6 py-20 md:px-10 md:py-28 lg:px-12">
          <p className="text-xs font-bold uppercase tracking-[.2em] text-violet-200">About PathPilot</p>
          <h1 className="mt-5 max-w-4xl text-5xl font-semibold leading-tight tracking-tight sm:text-6xl">Make your next career step easier to see.</h1>
          <p className="mt-6 max-w-2xl text-base leading-7 text-white/70 sm:text-lg">PathPilot brings career roadmaps and practical learning into a single journey, helping learners see what to explore and what to work on next.</p>
          <Link to="/guest/career-paths" className="btn-primary mt-8">Explore learning paths <span aria-hidden="true">→</span></Link>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-6 py-14 md:px-10 md:py-20 lg:px-12">
        <div className="grid gap-10 lg:grid-cols-[.8fr_1.2fr] lg:gap-20">
          <div><p className="text-xs font-bold uppercase tracking-[.18em] text-primary">The idea</p><h2 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">A clearer route from curiosity to capability.</h2></div>
          <div className="space-y-5 text-sm leading-7 text-slate-600"><p>It can be difficult to know which skills to build, which resources to trust, and how to tell whether you are making progress. PathPilot organizes those pieces into learning paths with distinct stages.</p><p>Every published route is shaped by its own learning content and resources. Learners can enroll, complete stages, try quizzes, and review their progress as they go.</p><p>The goal is straightforward: help people take a useful next step, then make the next one easier to find.</p></div>
        </div>
      </section>

      <section className="border-y border-neutral-border bg-white">
        <div className="mx-auto max-w-7xl px-6 py-12 md:px-10 md:py-16 lg:px-12">
          <div className="mb-8"><p className="text-xs font-bold uppercase tracking-[.18em] text-primary">Published learning content</p><h2 className="mt-2 text-2xl font-semibold">What’s available in PathPilot today</h2></div>
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-3">
            {[[paths.length, 'Published paths'], [phases, 'Learning stages'], [questions, 'Quiz questions']].map(([value, label], index) => <Reveal key={label} delay={index * 70}><div className="h-full rounded-2xl border border-slate-200 bg-slate-50 p-6 sm:p-8"><p className="text-3xl font-bold tracking-tight text-primary sm:text-4xl">{value}</p><p className="mt-2 text-sm font-medium text-slate-600">{label}</p></div></Reveal>)}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-6 py-14 md:px-10 md:py-20 lg:px-12">
        <div className="flex flex-col justify-between gap-6 rounded-3xl bg-gradient-to-br from-[#0b1020] to-[#21114b] p-8 text-white sm:p-10 md:flex-row md:items-center">
          <div><p className="text-xs font-bold uppercase tracking-[.18em] text-violet-200">Take your first step</p><h2 className="mt-3 text-3xl font-semibold">Find a route that interests you.</h2><p className="mt-3 max-w-xl text-sm leading-6 text-white/70">Explore current learning paths and decide what you want to build next.</p></div>
          <Link to="/guest/career-paths" className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-white px-5 py-3 font-bold text-[#28125f] hover:bg-violet-100">Browse paths <span aria-hidden="true">→</span></Link>
        </div>
      </section>
    </main>
    <GuestFooter />
  </div>
}
