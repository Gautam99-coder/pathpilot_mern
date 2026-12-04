import { apiFetch } from '@/api';
import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import UserNavbar from '../../components/user/UserNavbar'
import UserFooter from '../../components/user/UserFooter'

function LoadingRoadmaps() {
  return (
    <div className="grid gap-4 md:grid-cols-2" aria-label="Loading your roadmaps" aria-busy="true">
      {[0, 1].map(item => <div key={item} className="border border-neutral-border bg-white p-6">
        <div className="skeleton h-4 w-1/3" />
        <div className="skeleton mt-4 h-7 w-2/3" />
        <div className="skeleton mt-8 h-2 w-full" />
        <div className="skeleton mt-5 h-4 w-1/2" />
      </div>)}
    </div>
  )
}

export default function UserHome() {
  const [enrollments, setEnrollments] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const fetchEnrollments = useCallback(async () => {
    const token = localStorage.getItem('token')
    if (!token) {
      setEnrollments([])
      setError('Your session has expired. Please sign in again.')
      setLoading(false)
      return
    }

    setLoading(true)
    setError('')
    try {
      const response = await apiFetch('/api/user/dashboard', {
        headers: { Authorization: `Bearer ${token}` },
      })
      if (!response.ok) throw new Error('Your learning progress could not be loaded.')
      const data = await response.json()
      setEnrollments(Array.isArray(data) ? data : [])
    } catch (fetchError) {
      setError(fetchError.message || 'Could not connect. Check your connection and try again.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { fetchEnrollments() }, [fetchEnrollments])

  const userName = localStorage.getItem('userName') || 'learner'

  return (
    <div className="min-h-screen bg-background-light text-neutral-text-strong">
      <UserNavbar />
      <main className="mx-auto max-w-7xl px-6 py-10 md:px-10 md:py-14 lg:px-12">
        <header className="flex flex-col justify-between gap-5 border-b border-neutral-border pb-8 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[.16em] text-clay">Your workspace</p>
            <h1 className="mt-2 text-4xl font-medium sm:text-5xl">Welcome back, {userName}.</h1>
            <p className="mt-3 max-w-xl text-sm leading-6 text-neutral-text-subtle">Pick up where you left off, or choose a new direction for your next chapter.</p>
          </div>
          <Link to="/workspace/career-paths" className="inline-flex items-center justify-center gap-2 self-start bg-primary px-5 py-3 text-sm font-semibold text-white transition hover:bg-primary-dark sm:self-auto">Explore roadmaps <span aria-hidden="true">→</span></Link>
        </header>

        <section className="py-9" aria-labelledby="learning-heading">
          <div className="mb-5 flex items-end justify-between gap-4">
            <div><p className="text-xs font-semibold uppercase tracking-[.16em] text-clay">Your progress</p><h2 id="learning-heading" className="mt-2 text-2xl font-medium">Continue learning</h2></div>
            <Link to="/workspace/career-mgmt" className="text-sm font-semibold text-primary hover:underline">All roadmaps <span aria-hidden="true">→</span></Link>
          </div>

          {loading ? <LoadingRoadmaps /> : error ? (
            <div className="border border-neutral-border bg-white px-6 py-8" role="alert">
              <p className="font-semibold">We couldn’t load your progress.</p>
              <p className="mt-2 text-sm text-neutral-text-subtle">{error}</p>
              <button type="button" onClick={fetchEnrollments} className="mt-4 border border-primary px-4 py-2 text-sm font-semibold text-primary transition hover:bg-sage/40">Try again</button>
            </div>
          ) : enrollments.length === 0 ? (
            <div className="grid gap-6 border border-neutral-border bg-white p-6 sm:grid-cols-[1fr_auto] sm:items-center sm:p-8">
              <div><p className="text-sm font-semibold">Your learning map starts with one choice.</p><p className="mt-2 max-w-xl text-sm leading-6 text-neutral-text-subtle">Explore the available career roadmaps and choose a sequence of skills that fits your goals.</p></div>
              <Link to="/workspace/career-paths" className="inline-flex items-center justify-center gap-2 border border-primary px-4 py-3 text-sm font-semibold text-primary transition hover:bg-sage/40">Browse career paths <span aria-hidden="true">→</span></Link>
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {enrollments.map((enrollment, index) => {
                const path = enrollment.careerPath
                if (!path) return null
                const phases = path.phases || []
                const completedCount = enrollment.completedPhases?.length || 0
                const progress = phases.length ? Math.round(completedCount / phases.length * 100) : Number(enrollment.progress || 0)
                const nextPhase = phases.find(phase => !enrollment.completedPhases?.includes(phase._id))
                return (
                  <Link key={enrollment._id || path._id || index} to={`/workspace/progress/${path._id}`} className="group border border-neutral-border bg-white p-6 transition-colors hover:border-primary/50">
                    <div className="flex items-start justify-between gap-4">
                      <div><p className="text-[10px] font-semibold uppercase tracking-[.14em] text-clay">{path.category || 'Career roadmap'}</p><h3 className="mt-2 text-2xl font-medium group-hover:text-primary">{path.title}</h3></div>
                      <span className="material-icons-round text-2xl text-primary" aria-hidden="true">alt_route</span>
                    </div>
                    {nextPhase ? <p className="mt-5 text-sm text-neutral-text-subtle">Next milestone <span className="font-semibold text-neutral-text-strong">{nextPhase.title || nextPhase.name || `Stage ${completedCount + 1}`}</span></p> : <p className="mt-5 text-sm font-medium text-primary">All listed milestones complete</p>}
                    <div className="mt-5 flex items-center justify-between text-xs text-neutral-text-subtle"><span>{completedCount} of {phases.length} milestones</span><span className="font-semibold text-primary">{progress}%</span></div>
                    <div className="progress-bar mt-2" role="progressbar" aria-label={`${path.title} progress`} aria-valuenow={progress} aria-valuemin="0" aria-valuemax="100"><div className="progress-fill transition-[width] duration-500" style={{ width: `${progress}%` }} /></div>
                    <div className="mt-5 flex justify-between border-t border-neutral-border pt-4 text-xs"><span className="text-neutral-text-subtle">{phases.length} learning milestones</span><span className="font-semibold text-primary">Continue route →</span></div>
                  </Link>
                )
              })}
            </div>
          )}
        </section>

        <section className="grid gap-8 border-t border-neutral-border py-8 md:grid-cols-2">
          <div><p className="text-xs font-semibold uppercase tracking-[.16em] text-clay">Keep exploring</p><h2 className="mt-2 text-2xl font-medium">Build momentum one step at a time.</h2><p className="mt-3 max-w-md text-sm leading-6 text-neutral-text-subtle">Your roadmap progress is saved as you complete milestones. Return to your map whenever you’re ready for the next one.</p></div>
          <div className="divide-y divide-neutral-border border-y border-neutral-border">
            {[
              { to: '/workspace/career-paths', icon: 'alt_route', title: 'Career roadmaps', description: 'Compare available learning routes.' },
              { to: '/workspace/resources', icon: 'library_books', title: 'Learning resources', description: 'Browse the current resource library.' },
              { to: '/workspace/certificates', icon: 'verified', title: 'Certificates', description: 'View certificates linked to your learning.' },
            ].map(item => <Link key={item.to} to={item.to} className="group flex items-center gap-4 py-4"><span className="material-icons-round text-xl text-primary" aria-hidden="true">{item.icon}</span><span className="min-w-0 flex-1"><span className="block text-sm font-semibold group-hover:text-primary">{item.title}</span><span className="mt-1 block text-xs text-neutral-text-subtle">{item.description}</span></span><span className="text-neutral-text-subtle transition-transform group-hover:translate-x-1" aria-hidden="true">→</span></Link>)}
          </div>
        </section>
      </main>
      <UserFooter />
    </div>
  )
}
