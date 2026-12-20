import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  Stethoscope,
  Landmark,
  Scale,
  Palette,
  FlaskConical,
  Briefcase,
  Shield,
  Cpu,
  X,
  ArrowRight
} from 'lucide-react'
import { apiFetch } from '@/api'

const CAREER_FIELDS = [
  { id: 'Medical & Healthcare', short: 'Medical', icon: Stethoscope, color: 'bg-emerald-50 text-emerald-700 border-emerald-200', query: 'Medical' },
  { id: 'Commerce & Finance', short: 'Finance & CA', icon: Landmark, color: 'bg-amber-50 text-amber-700 border-amber-200', query: 'Commerce' },
  { id: 'Arts & Humanities', short: 'Law & Arts', icon: Scale, color: 'bg-rose-50 text-rose-700 border-rose-200', query: 'Arts' },
  { id: 'Design & Creative', short: 'Design', icon: Palette, color: 'bg-violet-50 text-violet-700 border-violet-200', query: 'Design' },
  { id: 'Science & Research', short: 'Science', icon: FlaskConical, color: 'bg-cyan-50 text-cyan-700 border-cyan-200', query: 'Science' },
  { id: 'Business & Management', short: 'Business', icon: Briefcase, color: 'bg-blue-50 text-blue-700 border-blue-200', query: 'Business' },
  { id: 'Government Examinations', short: 'Govt. Exams', icon: Shield, color: 'bg-orange-50 text-orange-700 border-orange-200', query: 'Government' },
  { id: 'Technology & Engineering', short: 'Tech & Engg', icon: Cpu, color: 'bg-slate-100 text-slate-800 border-slate-200', query: 'Engineering' }
]

const STORAGE_KEY = 'pathpilot-welcome-seen'

export default function CareerWelcomeModal() {
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)
  const [selected, setSelected] = useState('')
  const [allPaths, setAllPaths] = useState([])

  useEffect(() => {
    try {
      if (localStorage.getItem(STORAGE_KEY) === '1') return undefined
    } catch {
      return undefined
    }
    const timer = window.setTimeout(() => setOpen(true), 500)
    apiFetch('/api/paths')
      .then((r) => (r.ok ? r.json() : []))
      .then((d) => setAllPaths(Array.isArray(d) ? d : []))
      .catch(() => {})
    return () => window.clearTimeout(timer)
  }, [])

  const closeAndRemember = () => {
    try {
      localStorage.setItem(STORAGE_KEY, '1')
    } catch {
      /* ignore */
    }
    setOpen(false)
  }

  const suggestedCourses = useMemo(() => {
    if (!selected || !allPaths.length) return []
    const q = selected.split('&')[0].trim().toLowerCase()
    const matches = allPaths.filter((p) =>
      `${p.stream || ''} ${p.category || ''} ${p.title || ''}`.toLowerCase().includes(q)
    )
    return (matches.length ? matches : allPaths).slice(0, 3)
  }, [selected, allPaths])

  const handleContinue = () => {
    const picked = CAREER_FIELDS.find((f) => f.id === selected)
    closeAndRemember()
    if (!picked) return
    try {
      localStorage.setItem('pathpilot-selected-stream', picked.id)
    } catch {
      /* ignore */
    }
    navigate(localStorage.getItem('token') ? '/workspace/discover' : `/career-paths?q=${encodeURIComponent(picked.query)}`)
  }

  if (!open) return null

  return (
    <div
      className="fixed inset-0 z-[120] flex items-center justify-center bg-[#0E1220]/60 p-4 backdrop-blur-[3px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="welcome-career-title"
    >
      <div className="relative max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-6 shadow-[var(--shadow-raised)] sm:p-8">
        <button
          type="button"
          onClick={closeAndRemember}
          aria-label="Skip and close"
          className="absolute right-4 top-4 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full text-[var(--ink-soft)] hover:bg-[var(--paper-2)] hover:text-[var(--ink)]"
        >
          <X className="h-4 w-4" />
        </button>

        <p className="font-mono-label text-[var(--signal)]">WELCOME TO PATHPILOT</p>
        <h2 id="welcome-career-title" className="mt-2 font-display text-2xl font-extrabold tracking-tight text-[var(--ink)] sm:text-3xl">
          What interests you?
        </h2>
        <p className="mt-1.5 text-sm text-[var(--ink-soft)]">
          Pick a field to see suggested courses &amp; roadmaps right away, or skip for now.
        </p>

        <div className="mt-5 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          {CAREER_FIELDS.map((field) => {
            const Icon = field.icon
            const isPicked = selected === field.id
            return (
              <button
                key={field.id}
                type="button"
                onClick={() => setSelected(field.id)}
                className={`flex cursor-pointer flex-col items-center gap-2 rounded-xl border p-3 text-center transition-all ${
                  isPicked
                    ? 'border-[var(--signal)] bg-[color-mix(in_srgb,var(--signal)_10%,var(--surface))] ring-2 ring-[var(--signal)]/30'
                    : 'border-[var(--line)] bg-[var(--paper)]/40 hover:border-[var(--ink)]'
                }`}
              >
                <span className={`flex h-9 w-9 items-center justify-center rounded-lg border ${field.color}`}>
                  <Icon className="h-4 w-4" strokeWidth={1.75} />
                </span>
                <span className="text-xs font-semibold text-[var(--ink)]">{field.short}</span>
              </button>
            )
          })}
        </div>

        {/* Live Suggested Courses based on selected interest */}
        {selected && suggestedCourses.length > 0 && (
          <div className="mt-5 rounded-xl border border-[var(--line)] bg-[var(--paper)] p-4">
            <p className="font-mono-label text-[10px] text-[var(--signal)]">
              SUGGESTED COURSES FOR {selected.toUpperCase()}
            </p>
            <div className="mt-2.5 space-y-2">
              {suggestedCourses.map((course) => (
                <Link
                  key={course._id}
                  to={`/roadmap/${course._id}`}
                  onClick={closeAndRemember}
                  className="flex items-center justify-between gap-3 rounded-lg border border-[var(--line)] bg-[var(--surface)] px-3.5 py-2.5 text-sm transition hover:border-[var(--signal)]"
                >
                  <div className="min-w-0">
                    <p className="truncate font-semibold text-[var(--ink)]">{course.title}</p>
                    <p className="text-[11px] text-[var(--ink-soft)]">{course.phases?.length || 0} stages · Verified roadmap</p>
                  </div>
                  <ArrowRight className="h-4 w-4 shrink-0 text-[var(--signal)]" />
                </Link>
              ))}
            </div>
          </div>
        )}

        <div className="mt-6 flex items-center justify-between gap-3 border-t border-[var(--line)] pt-4">
          <button
            type="button"
            onClick={closeAndRemember}
            className="cursor-pointer px-3 py-2 text-sm font-medium text-[var(--ink-soft)] hover:text-[var(--ink)]"
          >
            Skip for now
          </button>
          <button
            type="button"
            onClick={handleContinue}
            disabled={!selected}
            className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-xl bg-[#FF6A2B] px-5 text-sm font-semibold text-white transition hover:bg-[#E24F12] disabled:cursor-not-allowed disabled:opacity-40"
          >
            Explore more
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  )
}
