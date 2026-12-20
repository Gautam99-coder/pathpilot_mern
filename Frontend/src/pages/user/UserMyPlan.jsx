import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { apiFetch } from '../../api'

export default function UserMyPlan() {
  const [plans, setPlans] = useState([])
  const [activeId, setActiveId] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [toggling, setToggling] = useState('')

  const loadPlans = async () => {
    try {
      const token = localStorage.getItem('token')
      const res = await apiFetch('/api/career/roadmaps', {
        headers: { Authorization: `Bearer ${token}` }
      })
      const data = await res.json().catch(() => [])
      if (!res.ok) throw new Error(data.message || 'Could not load roadmaps.')
      setPlans(Array.isArray(data) ? data : [])
      if (data.length && !activeId) setActiveId(data[0]._id)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadPlans()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const selectedPlan = plans.find((p) => p._id === activeId) || plans[0] || null

  const togglePhase = async (phase) => {
    if (!selectedPlan) return
    setToggling(phase._id)
    setError('')
    try {
      const token = localStorage.getItem('token')
      const res = await apiFetch(`/api/career/roadmaps/${selectedPlan._id}/phase`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ phaseId: phase._id, completed: !phase.completed })
      })
      const updated = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(updated.message || 'Could not update phase.')
      setPlans((prev) => prev.map((p) => (p._id === updated._id ? updated : p)))
    } catch (err) {
      setError(err.message)
    } finally {
      setToggling('')
    }
  }

  if (loading) {
    return (
      <div className="mx-auto max-w-5xl px-6 py-10">
        <div className="skeleton h-10 w-64 rounded-lg" />
        <div className="skeleton mt-6 h-72 rounded-2xl" />
      </div>
    )
  }

  return (
    <div className="cerebral-grid min-h-screen">
      <section className="cerebral-dark border-b border-white/10 py-10 md:py-14">
        <div className="mx-auto flex max-w-5xl flex-wrap items-end justify-between gap-4 px-5 sm:px-8">
          <div>
            <p className="font-mono-label text-[#D7F36B]">STEP 2 · WEEKLY STUDY CHECKLIST</p>
            <h1 className="mt-2 font-display text-3xl font-extrabold tracking-tight text-white sm:text-5xl">
              My Learning <span className="font-serif-accent font-normal text-[#FF6A2B]">Plan.</span>
            </h1>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-white/75 sm:text-base">
              Your active day-to-day execution tracker—check off completed study phases, track hours, and follow verified resources.
            </p>
          </div>
          <Link
            to="/workspace/discover"
            className="inline-flex h-10 items-center gap-2 rounded-full bg-[#FF6A2B] px-5 text-xs font-bold text-white transition hover:bg-[#E24F12]"
          >
            <span className="material-icons-round text-base">add</span>
            Create Plan via AI Discovery
          </Link>
        </div>
      </section>

      <div className="mx-auto max-w-5xl px-5 py-8 sm:px-8 sm:py-10">

      {error && (
        <div className="mt-5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {error}
        </div>
      )}

      {!selectedPlan ? (
        <div className="mt-8 rounded-2xl border border-dashed border-[var(--page-border)] bg-[var(--page-card)] p-12 text-center">
          <span className="material-icons-round text-4xl text-primary/60">alt_route</span>
          <h2 className="mt-3 text-lg font-semibold text-[var(--page-fg)]">No personalized roadmap yet</h2>
          <p className="mt-1 text-sm text-[var(--page-subtle)]">
            Complete AI Career Discovery and click “Build Personalized Roadmap” to create your first plan.
          </p>
          <Link to="/workspace/discover" className="btn-primary mt-5">
            Open Career Discovery
          </Link>
        </div>
      ) : (
        <div className="mt-8 space-y-6">
          {plans.length > 1 && (
            <div className="flex flex-wrap gap-2">
              {plans.map((p) => (
                <button
                  key={p._id}
                  type="button"
                  onClick={() => setActiveId(p._id)}
                  className={`rounded-lg border px-3.5 py-2 text-xs font-semibold transition ${
                    p._id === selectedPlan._id
                      ? 'border-primary bg-sage text-primary'
                      : 'border-[var(--page-border)] bg-[var(--page-card)] text-[var(--page-subtle)]'
                  }`}
                >
                  {p.title} ({p.progress}%)
                </button>
              ))}
            </div>
          )}

          <div className="rounded-2xl border border-[var(--page-border)] bg-[var(--page-card)] p-6">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <span className="inline-block rounded-full bg-sage px-2.5 py-0.5 text-[11px] font-semibold text-primary">
                  {selectedPlan.stream} · {selectedPlan.targetTimeline || 'Self-paced'}
                </span>
                <h2 className="mt-2 text-2xl font-semibold text-[var(--page-fg)]">{selectedPlan.title}</h2>
                {selectedPlan.summary && (
                  <p className="mt-1 max-w-2xl text-sm text-[var(--page-subtle)]">{selectedPlan.summary}</p>
                )}
              </div>
              <div className="text-right">
                <p className="text-2xl font-semibold text-primary">{selectedPlan.progress}%</p>
                <p className="text-xs text-[var(--page-subtle)]">Completed</p>
              </div>
            </div>
            <div className="progress-bar mt-4">
              <div className="progress-fill" style={{ width: `${selectedPlan.progress}%` }} />
            </div>
          </div>

          <div className="space-y-4">
            {selectedPlan.phases.map((phase, index) => (
              <section
                key={phase._id || index}
                className="rounded-2xl border border-[var(--page-border)] bg-[var(--page-card)] p-5 sm:p-6"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <button
                      type="button"
                      disabled={toggling === phase._id}
                      onClick={() => togglePhase(phase)}
                      className={`mt-0.5 flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-md border transition ${
                        phase.completed
                          ? 'border-emerald-600 bg-emerald-600 text-white'
                          : 'border-[var(--page-border)] bg-[var(--page-bg)] hover:border-primary'
                      }`}
                      aria-label={phase.completed ? 'Mark phase incomplete' : 'Mark phase complete'}
                    >
                      {phase.completed && <span className="material-icons-round text-sm">check</span>}
                    </button>
                    <div>
                      <h3 className={`text-lg font-semibold ${phase.completed ? 'text-[var(--page-subtle)] line-through' : 'text-[var(--page-fg)]'}`}>
                        {phase.title}
                      </h3>
                      {phase.description && (
                        <p className="mt-1 text-sm text-[var(--page-subtle)]">{phase.description}</p>
                      )}
                    </div>
                  </div>
                  <span className="rounded-md bg-[var(--page-muted)] px-2.5 py-1 text-xs font-medium text-[var(--page-subtle)]">
                    ~{phase.estimatedHours} hrs
                  </span>
                </div>

                <div className="mt-4 grid gap-4 md:grid-cols-2">
                  {phase.topics?.length > 0 && (
                    <div>
                      <h4 className="text-xs font-semibold uppercase tracking-wider text-[var(--page-subtle)]">Topics</h4>
                      <ul className="mt-1.5 list-disc space-y-1 pl-4 text-sm text-[var(--page-fg)]">
                        {phase.topics.map((t, i) => <li key={i}>{t}</li>)}
                      </ul>
                    </div>
                  )}

                  {phase.activities?.length > 0 && (
                    <div>
                      <h4 className="text-xs font-semibold uppercase tracking-wider text-[var(--page-subtle)]">Practical Activities</h4>
                      <ul className="mt-1.5 list-disc space-y-1 pl-4 text-sm text-[var(--page-fg)]">
                        {phase.activities.map((a, i) => <li key={i}>{a}</li>)}
                      </ul>
                    </div>
                  )}
                </div>

                {phase.resources?.length > 0 && (
                  <div className="mt-4 flex flex-wrap gap-2">
                    {phase.resources.map((res, i) => (
                      <a
                        key={i}
                        href={res.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--page-border)] px-3 py-1.5 text-xs font-medium text-primary hover:border-primary"
                      >
                        <span className="material-icons-round text-sm">open_in_new</span>
                        {res.title}
                      </a>
                    ))}
                  </div>
                )}

                {phase.completionCriteria && (
                  <p className="mt-4 border-t border-[var(--page-border)] pt-3 text-xs text-[var(--page-subtle)]">
                    <strong className="text-[var(--page-fg)]">Completion criteria:</strong> {phase.completionCriteria}
                  </p>
                )}
              </section>
            ))}
          </div>
        </div>
      )}
      </div>
    </div>
  )
}
