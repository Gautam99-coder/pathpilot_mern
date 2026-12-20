import { apiFetch } from '@/api';
import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import GuestNavbar from '../../components/guest/GuestNavbar'
import GuestFooter from '../../components/guest/GuestFooter'
import PathPilotLoader from '../../components/shared/PathPilotLoader'

export default function GuestCourseDetail() {
  const { title } = useParams()
  const decoded = decodeURIComponent(title || '')
  const [path, setPath] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const token = localStorage.getItem('token')
  const role = localStorage.getItem('userRole')

  useEffect(() => {
    const controller = new AbortController()
    apiFetch('/api/paths', { signal: controller.signal })
      .then(async response => {
        if (!response.ok) throw new Error('Courses are unavailable right now.')
        return response.json()
      })
      .then(paths => {
        const match = paths.find(item => item.title?.toLowerCase() === decoded.toLowerCase())
        if (!match) throw new Error('This course could not be found.')
        return apiFetch(`/api/paths/${match._id}`, { signal: controller.signal })
      })
      .then(async response => {
        if (!response.ok) throw new Error('This course could not be loaded.')
        setPath(await response.json())
      })
      .catch(fetchError => { if (fetchError.name !== 'AbortError') setError(fetchError.message) })
      .finally(() => { if (!controller.signal.aborted) setLoading(false) })
    return () => controller.abort()
  }, [decoded])

  return (
    <div className="min-h-screen bg-[var(--page-bg)] text-[var(--page-fg)] antialiased">
      <GuestNavbar />
      {loading ? (
        <PathPilotLoader />
      ) : error || !path ? (
        <main className="mx-auto max-w-5xl px-6 py-16" role="alert">
          <p className="editorial-kicker">Course Unavailable</p>
          <h1 className="mt-3 font-heading text-3xl font-semibold">{error || 'Course unavailable'}</h1>
          <Link to="/career-paths" className="btn-secondary mt-5">
            Browse courses →
          </Link>
        </main>
      ) : (
        <>
          <header className="border-b border-[var(--page-border)] bg-[var(--page-card)] py-12">
            <div className="mx-auto max-w-7xl px-6 md:px-10 lg:px-12">
              <nav className="mb-6 flex items-center gap-2 text-xs text-[var(--page-subtle)]">
                <Link to="/" className="hover:text-primary">Home</Link>
                <span>/</span>
                <Link to="/career-paths" className="hover:text-primary">Courses</Link>
                <span>/</span>
                <span className="font-semibold text-primary">{path.title}</span>
              </nav>
              <div className="flex flex-col gap-6 sm:flex-row sm:items-center">
                {path.image && (
                  <img src={path.image} alt={path.title} className="h-24 w-36 rounded-xl border border-[var(--page-border)] object-cover" />
                )}
                <div>
                  <p className="editorial-kicker">{path.category || 'Course'}</p>
                  <h1 className="mt-2 font-heading text-3xl font-semibold sm:text-4xl">{path.title}</h1>
                  <p className="mt-2 max-w-3xl text-sm leading-6 text-[var(--page-subtle)]">{path.description}</p>
                </div>
              </div>
            </div>
          </header>

          <main className="mx-auto grid max-w-7xl gap-10 px-6 py-12 md:px-10 lg:grid-cols-[1fr_20rem] lg:px-12">
            <section>
              <h2 className="mb-6 font-heading text-2xl font-semibold">Learning roadmap</h2>
              {path.phases?.length ? (
                <ol className="space-y-4">
                  {path.phases.map((phase, index) => (
                    <li key={phase._id || index} className="rounded-xl border border-[var(--page-border)] bg-[var(--page-card)] p-6">
                      <div className="flex items-start gap-4">
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-sage font-mono text-xs font-bold text-primary">
                          {String(index + 1).padStart(2, '0')}
                        </span>
                        <div className="min-w-0 flex-1">
                          <h3 className="font-heading text-lg font-semibold">{phase.title}</h3>
                          {phase.description && <p className="mt-2 text-sm text-[var(--page-subtle)]">{phase.description}</p>}
                          {phase.content && <p className="mt-3 whitespace-pre-line text-sm leading-6 text-[var(--page-subtle)]">{phase.content}</p>}
                          {(phase.links?.length || phase.files?.length) > 0 && (
                            <ul className="mt-4 flex flex-wrap gap-3">
                              {phase.links?.map((link, i) => (
                                <li key={`link-${i}`}>
                                  <a className="text-xs font-semibold text-primary underline underline-offset-2" href={link.url} target="_blank" rel="noreferrer">
                                    {link.title || 'Learning resource'} ↗
                                  </a>
                                </li>
                              ))}
                              {phase.files?.map((file, i) => (
                                <li key={`file-${i}`}>
                                  <a className="text-xs font-semibold text-primary underline underline-offset-2" href={file.url} target="_blank" rel="noreferrer">
                                    {file.title || 'Course file'} ↗
                                  </a>
                                </li>
                              ))}
                            </ul>
                          )}
                        </div>
                      </div>
                    </li>
                  ))}
                </ol>
              ) : (
                <p className="rounded-xl border border-[var(--page-border)] bg-[var(--page-card)] p-6 text-sm text-[var(--page-subtle)]">
                  Course stages are not available yet.
                </p>
              )}
            </section>

            <aside className="h-fit space-y-6">
              <div className="rounded-xl border border-[var(--page-border)] bg-[var(--page-card)] p-6">
                <p className="editorial-kicker">Start Learning</p>
                <h2 className="mt-2 font-heading text-xl font-semibold">Ready to begin?</h2>
                <p className="mt-2 text-sm text-[var(--page-subtle)]">
                  {token ? 'Open this course in your workspace to enroll and track your progress.' : 'Sign in to enroll and keep track of your learning progress.'}
                </p>
                {token ? (
                  <Link to={role === 'admin' ? '/admin/career-paths' : `/workspace/course/${path._id}`} className="btn-primary mt-5 w-full">
                    Open in Workspace →
                  </Link>
                ) : (
                  <>
                    <Link to="/register" className="btn-primary mt-5 w-full">Create an account</Link>
                    <Link to="/login" className="btn-secondary mt-3 w-full">Member login</Link>
                  </>
                )}
              </div>

              <div className="rounded-xl border border-[var(--page-border)] bg-[var(--page-card)] p-6">
                <h2 className="font-heading text-lg font-semibold">Course details</h2>
                <ul className="mt-4 space-y-2.5 text-sm text-[var(--page-subtle)]">
                  <li>· {path.phases?.length || 0} learning stages</li>
                  <li>· Curated YouTube video lessons</li>
                  <li>· PDF resources &amp; stage quizzes</li>
                  <li>· Certificate on completion</li>
                </ul>
              </div>
            </aside>
          </main>
        </>
      )}
      <GuestFooter />
    </div>
  )
}
