import { apiFetch } from '@/api';
import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import GuestNavbar from '../../components/guest/GuestNavbar'
import GuestFooter from '../../components/guest/GuestFooter'
import PathPilotLoader from '../../components/shared/PathPilotLoader'

export default function GuestRoadmapDetail() {
  const { id } = useParams()
  const [path, setPath] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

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
    <div className="min-h-screen bg-background-light text-neutral-text-strong">
      <GuestNavbar />
      {loading ? <PathPilotLoader /> : error || !path ? <main className="mx-auto max-w-5xl px-6 py-16 md:px-10" role="alert"><p className="text-xs font-semibold uppercase tracking-[.16em] text-clay">Roadmap unavailable</p><h1 className="mt-3 text-3xl font-medium">{error || 'This roadmap could not be found.'}</h1><Link to="/guest/career-paths" className="mt-6 inline-flex text-sm font-semibold text-primary hover:underline">Browse all roadmaps →</Link></main> : <>
        <header className="border-b border-neutral-border bg-white">
          <div className="mx-auto max-w-7xl px-6 py-12 md:px-10 md:py-16 lg:px-12">
            <nav className="mb-6 flex items-center gap-2 text-xs text-neutral-text-subtle"><Link to="/guest/home" className="hover:text-primary">Home</Link><span aria-hidden="true">/</span><Link to="/guest/career-paths" className="hover:text-primary">Roadmaps</Link><span aria-hidden="true">/</span><span className="text-primary">{path.title}</span></nav>
            <p className="text-xs font-semibold uppercase tracking-[.16em] text-clay">{path.category || 'Career roadmap'}</p>
            <h1 className="hero-heading mt-3 max-w-3xl text-4xl font-medium sm:text-5xl">{path.title}</h1>
            <p className="mt-4 max-w-2xl text-sm leading-6 text-neutral-text-subtle">{path.description}</p>
            <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-3 text-xs text-neutral-text-subtle"><span>{path.phases?.length || 0} learning milestones</span><span>Move at your own pace</span></div>
          </div>
        </header>

        <main className="mx-auto grid max-w-7xl gap-10 px-6 py-10 md:px-10 md:py-14 lg:grid-cols-[1fr_18rem] lg:px-12">
          <section aria-labelledby="milestones-heading">
            <p className="text-xs font-semibold uppercase tracking-[.16em] text-clay">The learning route</p><h2 id="milestones-heading" className="mt-2 text-2xl font-medium">Milestones in sequence</h2>
            {path.phases?.length ? <ol className="mt-7">{path.phases.map((phase, index) => <li className="relative flex gap-4 pb-5 last:pb-0" key={phase._id || index}>
              {index < path.phases.length - 1 && <span className="atlas-route-line absolute left-[17px] top-9 h-[calc(100%-1.4rem)] border-l border-dashed border-primary/35" aria-hidden="true" />}
              <span className="relative z-10 flex h-9 w-9 shrink-0 items-center justify-center border border-neutral-border bg-white text-xs font-semibold text-primary">{String(index + 1).padStart(2, '0')}</span>
              <article className="flex-1 border-b border-neutral-border bg-white px-5 py-4 last:border-b-0"><h3 className="font-semibold">{phase.title}</h3>{phase.description && <p className="mt-2 text-sm leading-6 text-neutral-text-subtle">{phase.description}</p>}
                {(phase.links?.length || phase.files?.length) > 0 && <ul className="mt-4 flex flex-wrap gap-3">{phase.links?.map((item, itemIndex) => <li key={`link-${itemIndex}`}><a href={item.url} target="_blank" rel="noreferrer" className="text-xs font-semibold text-primary underline underline-offset-2">{item.title || 'Open resource'} ↗</a></li>)}{phase.files?.map((item, itemIndex) => <li key={`file-${itemIndex}`}><a href={item.url} target="_blank" rel="noreferrer" className="text-xs font-semibold text-primary underline underline-offset-2">{item.title || 'Learning file'} ↗</a></li>)}</ul>}
              </article>
            </li>)}</ol> : <div className="mt-6 border border-neutral-border bg-white p-6 text-sm text-neutral-text-subtle">Milestones have not been added to this roadmap yet.</div>}
          </section>
          <aside className="h-fit border border-neutral-border bg-white p-6 lg:sticky lg:top-24">
            <p className="text-xs font-semibold uppercase tracking-[.16em] text-clay">Ready to begin?</p><h2 className="mt-2 text-xl font-medium">Keep your progress on this route.</h2><p className="mt-3 text-sm leading-6 text-neutral-text-subtle">Create an account or sign in to enroll and track completed milestones.</p>
            <Link to="/register" className="mt-6 flex justify-center bg-primary px-4 py-3 text-sm font-semibold text-white transition hover:bg-primary-dark">Create an account</Link>
            <Link to="/login" className="mt-3 flex justify-center border border-neutral-border px-4 py-3 text-sm font-semibold text-primary transition hover:bg-sage/40">Sign in</Link>
          </aside>
        </main>
      </>}
      <GuestFooter />
    </div>
  )
}
