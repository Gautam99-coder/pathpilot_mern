import { apiFetch } from '@/api'
import { useCallback, useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRight,
  Award,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Compass,
  NotebookPen,
  Pin,
  Plus,
  Sparkles
} from 'lucide-react'
import PathPilotGuide from '../../components/shared/PathPilotGuide'
import { YouTubeLogo } from '../../components/shared/PlatformIcons'

function LoadingWorkspace() {
  return (
    <div className="space-y-6" aria-label="Loading your workspace" aria-busy="true">
      <div className="skeleton h-40 w-full rounded-3xl" />
      <div className="grid gap-6 md:grid-cols-2">
        <div className="skeleton h-44 rounded-3xl" />
        <div className="skeleton h-44 rounded-3xl" />
      </div>
    </div>
  )
}

export default function UserHome() {
  const [enrollments, setEnrollments] = useState([])
  const [overview, setOverview] = useState(null)
  const [notes, setNotes] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const sliderRef = useRef(null)

  const loadWorkspace = useCallback(async () => {
    const token = localStorage.getItem('token')
    if (!token) {
      setError('Your session has expired. Please sign in again.')
      setLoading(false)
      return
    }

    setLoading(true)
    setError('')
    try {
      const headers = { Authorization: `Bearer ${token}` }
      const [enrollRes, overviewRes, notesRes] = await Promise.all([
        apiFetch('/api/user/dashboard', { headers }),
        apiFetch('/api/career/dashboard', { headers }),
        apiFetch('/api/notes', { headers })
      ])
      if (!enrollRes.ok) throw new Error('Your learning progress could not be loaded.')
      const enrollData = await enrollRes.json()
      setEnrollments(Array.isArray(enrollData) ? enrollData : [])
      if (overviewRes.ok) setOverview(await overviewRes.json())
      if (notesRes.ok) {
        const notesData = await notesRes.json()
        setNotes(Array.isArray(notesData) ? notesData : [])
      }
    } catch (fetchError) {
      setError(fetchError.message || 'Could not connect. Check your connection and try again.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadWorkspace()
  }, [loadWorkspace])

  const scrollSlider = (direction) => {
    if (!sliderRef.current) return
    sliderRef.current.scrollBy({ left: direction * 340, behavior: 'smooth' })
  }

  const userName = localStorage.getItem('userName') || 'Learner'
  const profile = overview?.profile
  const activePlan = overview?.activePlan
  const upcomingTasks = overview?.upcomingTasks || []
  const earnedCerts = enrollments.filter((e) => e.certificateAwarded).length

  return (
    <main className="cerebral-grid mx-auto w-full max-w-[1360px] flex-1 px-5 py-8 md:px-10 md:py-10">
      {error && (
        <div className="mb-6 rounded-2xl border border-rose-300 bg-rose-50 px-5 py-4 text-sm font-medium text-rose-700">
          {error}
        </div>
      )}

      {loading ? (
        <LoadingWorkspace />
      ) : (
        <div className="space-y-8">
          {/* 1. PRIORITY 1: CONTINUE LEARNING & ACTIVE PLAN HERO */}
          <section className="cerebral-dark relative overflow-hidden rounded-3xl border border-white/10 p-7 text-white shadow-[var(--shadow-raised)] md:p-9">
            <div className="grid items-center gap-8 lg:grid-cols-[1.35fr_auto]">
              <div>
                <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3.5 py-1 text-[11px] font-semibold">
                  <YouTubeLogo className="h-3.5 w-5" />
                  <span className="text-[#D7F36B]">
                    {profile?.stream ? `${profile.stream} · Studio` : 'Free Curated Career Studio'}
                  </span>
                </div>

                <h1 className="mt-4 font-display text-3xl font-extrabold tracking-tight sm:text-5xl">
                  Welcome back, <span className="text-[#FF6A2B]">{userName.split(' ')[0]}.</span>
                </h1>
                <p className="mt-3 max-w-2xl text-sm leading-6 text-white/75 sm:text-base">
                  {profile?.careerGoal
                    ? `Current goal: ${profile.careerGoal}. Resume your active roadmap or capture study notes below.`
                    : 'Resume your enrolled courses, check off your weekly learning plan, or explore new career paths.'}
                </p>

                {activePlan && (
                  <div className="mt-5 max-w-lg rounded-2xl border border-white/15 bg-white/5 p-4">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-mono-label text-[#D7F36B]">ACTIVE LEARNING PLAN · {activePlan.title}</span>
                      <span className="font-bold text-white">{activePlan.progress || 0}%</span>
                    </div>
                    <div className="mt-2 h-2 overflow-hidden rounded-full bg-white/15">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-[#FF6A2B] to-[#D7F36B]"
                        style={{ width: `${activePlan.progress || 0}%` }}
                      />
                    </div>
                    <div className="mt-2.5 flex items-center justify-between gap-2 text-xs">
                      <span className="truncate text-white/70">
                        {upcomingTasks[0] ? <>Next: <strong className="text-white">{upcomingTasks[0].title}</strong></> : 'All phases complete'}
                      </span>
                      <Link to="/workspace/my-plan" className="shrink-0 font-bold text-[#D7F36B] hover:underline">
                        Open Plan →
                      </Link>
                    </div>
                  </div>
                )}

                <div className="mt-6 flex flex-wrap gap-3">
                  {enrollments[0]?.careerPath?._id ? (
                    <Link
                      to={`/workspace/progress/${enrollments[0].careerPath._id}`}
                      className="inline-flex h-11 items-center gap-2 rounded-full bg-[#FF6A2B] px-6 text-xs font-bold text-white transition hover:bg-[#E24F12]"
                    >
                      Resume {enrollments[0].careerPath.title.slice(0, 26)}{enrollments[0].careerPath.title.length > 26 ? '…' : ''} <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  ) : (
                    <Link
                      to="/workspace/career-paths"
                      className="inline-flex h-11 items-center gap-2 rounded-full bg-[#FF6A2B] px-6 text-xs font-bold text-white transition hover:bg-[#E24F12]"
                    >
                      Browse Career Roadmaps <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  )}
                  <Link
                    to="/workspace/notes"
                    className="inline-flex h-11 items-center gap-2 rounded-full bg-[#D7F36B] px-5 text-xs font-bold text-[#0E1220] transition hover:bg-[#c7e652]"
                  >
                    <Plus className="h-4 w-4" />
                    Study Note
                  </Link>
                  <Link
                    to="/workspace/discover"
                    className="inline-flex h-11 items-center gap-2 rounded-full border border-white/25 bg-white/10 px-5 text-xs font-bold text-white transition hover:bg-white/20"
                  >
                    <Sparkles className="h-4 w-4 text-[#D7F36B]" />
                    AI Discovery
                  </Link>
                </div>
              </div>

              <div className="hidden lg:block">
                <PathPilotGuide size="sm" showOrbit={false} className="h-32 w-32" />
              </div>
            </div>
          </section>

          {/* 2. PRIORITY 2: ENROLLED COURSES & RECENT STUDY NOTES */}
          <div className="grid gap-8 lg:grid-cols-[1.45fr_0.95fr]">
            {/* Interactive Horizontal Learning Slider */}
            <section className="min-w-0 rounded-3xl border border-[var(--line)] bg-[var(--surface)] p-6 shadow-[var(--shadow-paper)]">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="font-mono-label text-[#FF6A2B]">JUMP BACK IN</p>
                  <h2 className="mt-1 font-display text-2xl font-extrabold text-[var(--ink)]">
                    Your enrolled roadmaps
                  </h2>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    aria-label="Slide left"
                    onClick={() => scrollSlider(-1)}
                    className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-[var(--line)] bg-[var(--paper)] hover:border-[#FF6A2B]"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    aria-label="Slide right"
                    onClick={() => scrollSlider(1)}
                    className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-[var(--line)] bg-[var(--paper)] hover:border-[#FF6A2B]"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                  <Link to="/workspace/career-paths" className="ml-1 text-xs font-bold text-[#5B3DF0] hover:underline">
                    Browse all →
                  </Link>
                </div>
              </div>

              {enrollments.length === 0 ? (
                <div className="mt-6 rounded-2xl border border-dashed border-[var(--line)] bg-[var(--paper)] p-8 text-center">
                  <p className="font-display text-xl font-bold">No enrolled roadmaps yet.</p>
                  <p className="mt-1.5 text-sm text-[var(--ink-soft)]">
                    Explore multi-stream courses curated from YouTube &amp; top free portals.
                  </p>
                  <Link
                    to="/workspace/career-paths"
                    className="mt-5 inline-flex items-center gap-2 rounded-full bg-[#0E1220] px-6 py-2.5 text-xs font-bold text-white hover:bg-[#FF6A2B]"
                  >
                    Explore Roadmaps <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              ) : (
                <div
                  ref={sliderRef}
                  className="no-scrollbar mt-5 flex snap-x snap-mandatory gap-4 overflow-x-auto pb-2"
                >
                  {enrollments.map((enr) => {
                    const path = enr.careerPath
                    const pct = enr.progress || 0
                    return (
                      <Link
                        key={enr._id}
                        to={`/workspace/progress/${path?._id}`}
                        className="group cerebral-card flex w-[280px] shrink-0 snap-start flex-col justify-between rounded-2xl border border-[var(--line)] bg-[var(--paper)] p-5 hover:border-[#FF6A2B]"
                      >
                        <div>
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-mono-label text-[10px] text-[#5B3DF0]">
                              {path?.category || 'Roadmap'}
                            </span>
                            <YouTubeLogo className="h-3 w-4" />
                          </div>
                          <h3 className="mt-2 line-clamp-2 font-display text-lg font-extrabold text-[var(--ink)] group-hover:text-[#FF6A2B]">
                            {path?.title || 'Untitled Path'}
                          </h3>
                        </div>

                        <div className="mt-5">
                          <div className="flex items-center justify-between text-xs font-bold">
                            <span className="text-[var(--ink-soft)]">Progress</span>
                            <span className="text-[var(--ink)]">{pct}%</span>
                          </div>
                          <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-[var(--line)]">
                            <div
                              className="h-full rounded-full bg-gradient-to-r from-[#FF6A2B] to-[#5B3DF0]"
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                          <span className="mt-4 inline-flex items-center gap-1 text-xs font-bold text-[#FF6A2B]">
                            Resume learning <ArrowRight className="h-3.5 w-3.5" />
                          </span>
                        </div>
                      </Link>
                    )
                  })}
                </div>
              )}
            </section>

            {/* Quick Study Notes Widget */}
            <section className="flex flex-col justify-between rounded-3xl border border-[var(--line)] bg-[var(--surface)] p-6 shadow-[var(--shadow-paper)]">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <p className="font-mono-label text-[#5B3DF0]">STUDY DESK</p>
                    <h2 className="mt-1 font-display text-2xl font-extrabold text-[var(--ink)]">
                      Recent notes
                    </h2>
                  </div>
                  <Link
                    to="/workspace/notes"
                    className="inline-flex h-9 items-center gap-1.5 rounded-full bg-[#0E1220] px-4 text-xs font-bold text-[#D7F36B] transition hover:bg-[#FF6A2B] hover:text-white"
                  >
                    <Plus className="h-3.5 w-3.5" /> New
                  </Link>
                </div>

                {notes.length === 0 ? (
                  <div className="mt-6 rounded-2xl border border-dashed border-[var(--line)] bg-[var(--paper)] p-6 text-center">
                    <NotebookPen className="mx-auto h-7 w-7 text-[#FF6A2B]" />
                    <p className="mt-2 font-display text-base font-bold">No notes saved yet</p>
                    <p className="mt-1 text-xs text-[var(--ink-soft)]">
                      Jot down YouTube timestamps, key formulas, and roadmap takeaways.
                    </p>
                  </div>
                ) : (
                  <div className="mt-4 space-y-2.5">
                    {notes.slice(0, 4).map((note) => (
                      <Link
                        key={note._id}
                        to="/workspace/notes"
                        className="block rounded-2xl border border-[var(--line)] bg-[var(--paper)] p-3.5 transition hover:border-[#5B3DF0]"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <p className="truncate text-sm font-bold text-[var(--ink)]">
                            {note.title || 'Untitled note'}
                          </p>
                          <div className="flex items-center gap-1.5">
                            {note.tag && (
                              <span className="rounded-full bg-[var(--surface)] px-2 py-0.5 text-[10px] font-bold text-[#5B3DF0]">
                                {note.tag}
                              </span>
                            )}
                            {note.pinned && <Pin className="h-3 w-3 text-[#FF6A2B]" />}
                          </div>
                        </div>
                        <p className="mt-1 line-clamp-1 text-xs text-[var(--ink-soft)]">
                          {note.content || 'Empty note — click to write'}
                        </p>
                      </Link>
                    ))}
                  </div>
                )}
              </div>

              <Link
                to="/workspace/notes"
                className="mt-5 inline-flex items-center gap-1.5 text-xs font-bold text-[#5B3DF0] hover:underline"
              >
                Open full Study Notes Studio →
              </Link>
            </section>
          </div>

          {/* 3. PRIORITY 3: PROGRESS OVERVIEW STATS */}
          <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                label: 'Enrolled Roadmaps',
                value: enrollments.length,
                to: '/workspace/career-mgmt',
                bg: 'bg-[#5B3DF0]/10 border-[#5B3DF0]/30',
                accent: 'text-[#5B3DF0]',
                icon: BookOpen
              },
              {
                label: 'Study Notes',
                value: notes.length,
                to: '/workspace/notes',
                bg: 'bg-[#D7F36B]/30 border-[#1F9D6B]/30',
                accent: 'text-[#0E1220]',
                icon: NotebookPen
              },
              {
                label: 'Certificates',
                value: earnedCerts,
                to: '/workspace/certificates',
                bg: 'bg-[var(--surface)] border-[var(--line)]',
                accent: 'text-[var(--ink)]',
                icon: Award
              },
              {
                label: 'Career Profile',
                value: profile?.onboardingCompleted ? 'Ready' : 'Setup',
                to: '/workspace/onboarding',
                bg: 'bg-[#FF6A2B]/10 border-[#FF6A2B]/30',
                accent: 'text-[#FF6A2B]',
                icon: Compass
              }
            ].map((item) => {
              const Icon = item.icon
              return (
                <Link
                  key={item.label}
                  to={item.to}
                  className={`cerebral-card flex items-center justify-between rounded-3xl border p-5 ${item.bg}`}
                >
                  <div>
                    <p className="font-mono-label text-[10px] text-[var(--ink-soft)]">{item.label}</p>
                    <p className={`mt-1.5 font-display text-3xl font-extrabold ${item.accent}`}>{item.value}</p>
                  </div>
                  <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[var(--surface)] text-[var(--ink)] shadow-sm">
                    <Icon className="h-5 w-5" />
                  </span>
                </Link>
              )
            })}
          </section>
        </div>
      )}
    </main>
  )
}
