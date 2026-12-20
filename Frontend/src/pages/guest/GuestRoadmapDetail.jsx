import { apiFetch } from '@/api';
import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import GuestNavbar from '../../components/guest/GuestNavbar'
import GuestFooter from '../../components/guest/GuestFooter'
import PathPilotLoader from '../../components/shared/PathPilotLoader'
import { getYouTubePosterUrl } from '../../utils/youtube'

export default function GuestRoadmapDetail() {
  const { id } = useParams()
  const [path, setPath] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const token = localStorage.getItem('token')
  const role = localStorage.getItem('userRole')

  useEffect(() => {
    const controller = new AbortController()
    apiFetch(`/api/paths/${id}`, { signal: controller.signal })
      .then(async response => {
        if (!response.ok) throw new Error(response.status === 404 ? 'This roadmap could not be found.' : 'This roadmap is unavailable right now.')
        return response.json()
      })
      .then(setPath)
      .catch(fetchError => { if (fetchError.name !== 'AbortError') setError(fetchError.message) })
      .finally(() => { if (!controller.signal.aborted) setLoading(false) })
    return () => controller.abort()
  }, [id])

  return (
    <div className="min-h-screen bg-[var(--page-bg)] text-[var(--page-fg)]">
      <GuestNavbar />

      {loading ? (
        <PathPilotLoader />
      ) : error || !path ? (
        <main className="mx-auto max-w-5xl px-6 py-16 md:px-10" role="alert">
          <p className="editorial-kicker">Roadmap Unavailable</p>
          <h1 className="mt-3 font-heading text-3xl font-semibold">{error || 'This roadmap could not be found.'}</h1>
          <Link to="/career-paths" className="btn-secondary mt-6">
            Browse all roadmaps →
          </Link>
        </main>
      ) : (
        <>
          <header className="border-b border-[var(--page-border)] bg-[var(--page-card)]">
            <div className="mx-auto max-w-7xl px-6 py-12 md:px-10 md:py-16 lg:px-12">
              <nav className="mb-6 flex items-center gap-2 text-xs text-[var(--page-subtle)]">
                <Link to="/" className="hover:text-primary">Home</Link>
                <span aria-hidden="true">/</span>
                <Link to="/career-paths" className="hover:text-primary">Roadmaps</Link>
                <span aria-hidden="true">/</span>
                <span className="font-semibold text-primary">{path.title}</span>
              </nav>

              <p className="editorial-kicker">{path.category || 'Career Roadmap'}</p>
              <h1 className="hero-heading mt-3 max-w-3xl font-heading text-4xl font-semibold sm:text-5xl">
                {path.title}
              </h1>
              <p className="mt-4 max-w-2xl text-sm leading-6 text-[var(--page-subtle)]">
                {path.description}
              </p>

              <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-medium text-[var(--page-subtle)]">
                <span>{path.phases?.length || 0} structured stages</span>
                <span>·</span>
                <span>Curated YouTube lessons &amp; PDFs</span>
                <span>·</span>
                <span>Stage quizzes included</span>
              </div>
            </div>
          </header>

          <main className="mx-auto grid max-w-7xl gap-10 px-6 py-12 md:px-10 md:py-16 lg:grid-cols-[1fr_20rem] lg:px-12">
            <section aria-labelledby="milestones-heading">
              <p className="editorial-kicker">Curriculum Sequence</p>
              <h2 id="milestones-heading" className="mt-2 font-heading text-2xl font-semibold">
                Learning stages
              </h2>

              {path.phases?.length ? (
                <ol className="mt-7 space-y-4">
                  {path.phases.map((phase, index) => {
                    const weekVideo = phase.links?.[0]?.url || phase.videoUrl || ''
                    const poster = getYouTubePosterUrl(weekVideo)
                    return (
                      <li key={phase._id || index} className="poster-3d-wrap">
                        <div className="poster-3d-card flex flex-col gap-5 rounded-xl border border-[var(--page-border)] bg-[var(--page-card)] p-5 sm:flex-row sm:items-center sm:p-6">
                          {poster && (
                            <div className="relative aspect-video w-full shrink-0 overflow-hidden rounded-lg bg-[#0d1221] sm:w-44">
                              <img src={poster} alt={phase.title} className="h-full w-full object-cover" loading="lazy" />
                              <span className="absolute left-2 top-2 rounded bg-[#0d1221]/85 px-2 py-0.5 font-mono text-[10px] font-bold text-white">
                                WEEK {String(index + 1).padStart(2, '0')}
                              </span>
                            </div>
                          )}
                          <div className="min-w-0 flex-1">
                            <span className="font-mono text-xs font-bold text-primary">
                              Stage {String(index + 1).padStart(2, '0')}
                            </span>
                            <h3 className="mt-1 font-heading text-xl font-semibold">{phase.title}</h3>
                            {(phase.description || phase.content) && (
                              <p className="mt-2 text-sm leading-6 text-[var(--page-subtle)]">
                                {phase.description || phase.content}
                              </p>
                            )}
                            <div className="mt-4 flex flex-wrap items-center gap-4 text-xs text-[var(--page-subtle)]">
                              {phase.links?.length > 0 && (
                                <span className="inline-flex items-center gap-1">
                                  <span className="material-icons-round text-sm text-primary" aria-hidden="true">play_circle</span>
                                  {phase.links.length} curated video{phase.links.length > 1 ? 's' : ''}
                                </span>
                              )}
                              {phase.files?.length > 0 && (
                                <span className="inline-flex items-center gap-1">
                                  <span className="material-icons-round text-sm text-clay" aria-hidden="true">description</span>
                                  {phase.files.length} study guide{phase.files.length > 1 ? 's' : ''}
                                </span>
                              )}
                              {phase.quizzes?.length > 0 && (
                                <span className="inline-flex items-center gap-1">
                                  <span className="material-icons-round text-sm text-primary" aria-hidden="true">quiz</span>
                                  {phase.quizzes.length} quiz questions
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                      </li>
                    )
                  })}
                </ol>
              ) : (
                <div className="mt-6 rounded-xl border border-[var(--page-border)] bg-[var(--page-card)] p-6 text-sm text-[var(--page-subtle)]">
                  Milestones have not been added to this roadmap yet.
                </div>
              )}
            </section>

            <aside className="h-fit rounded-xl border border-[var(--page-border)] bg-[var(--page-card)] p-6 lg:sticky lg:top-24">
              <p className="editorial-kicker">Ready to Start?</p>
              <h2 className="mt-2 font-heading text-xl font-semibold">
                {token ? 'Open in your workspace' : 'Enroll & track your progress'}
              </h2>
              <p className="mt-3 text-sm leading-6 text-[var(--page-subtle)]">
                {token
                  ? 'You are signed in. Open this course in your student workspace to enroll, watch lessons, and take quizzes.'
                  : 'Create a free account or sign in to enroll, complete stages, and earn your completion certificate.'}
              </p>

              {token ? (
                <Link
                  to={role === 'admin' ? '/admin/career-paths' : `/workspace/course/${path._id}`}
                  className="btn-primary mt-6 w-full"
                >
                  {role === 'admin' ? 'Manage in Admin' : 'Open Course Workspace'} →
                </Link>
              ) : (
                <div className="mt-6 space-y-3">
                  <Link to="/register" className="btn-primary w-full">
                    Create an account →
                  </Link>
                  <Link to="/login" className="btn-secondary w-full">
                    Sign in
                  </Link>
                </div>
              )}
            </aside>
          </main>
        </>
      )}

      <GuestFooter />
    </div>
  )
}
