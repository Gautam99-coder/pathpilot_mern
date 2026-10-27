import { apiFetch } from '@/api';
import { useEffect, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import GuestNavbar from '../../components/guest/GuestNavbar'
import GuestFooter from '../../components/guest/GuestFooter'

const images = [
  [/data|analyst|science/i, '/assets/datascience.png'],
  [/ai|machine learning/i, '/assets/ai-ml.png'],
  [/design|ux|ui/i, '/assets/uiuxdesigner.png'],
  [/full.?stack/i, '/assets/fullstackdev.png'],
  [/android|mobile/i, '/assets/androidDev.png'],
]

const imageFor = path => path.image || images.find(([pattern]) => pattern.test(`${path.title} ${path.category}`))?.[1]

export default function GuestCareerPath() {
  const [searchParams] = useSearchParams()
  const [query, setQuery] = useState(() => searchParams.get('q') || '')
  const [paths, setPaths] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    const controller = new AbortController()
    apiFetch('/api/paths', { signal: controller.signal })
      .then(async response => {
        if (!response.ok) throw new Error('Roadmaps are unavailable right now.')
        return response.json()
      })
      .then(data => setPaths(Array.isArray(data) ? data : []))
      .catch(fetchError => { if (fetchError.name !== 'AbortError') setError(fetchError.message) })
      .finally(() => { if (!controller.signal.aborted) setLoading(false) })
    return () => controller.abort()
  }, [attempt])

  const filtered = useMemo(() => paths.filter(path => `${path.title} ${path.description} ${path.category}`.toLowerCase().includes(query.toLowerCase())), [paths, query])

  return (
    <div className="min-h-screen bg-background-light text-neutral-text-strong">
      <GuestNavbar />
      <header className="border-b border-neutral-border bg-white">
        <div className="mx-auto max-w-7xl px-6 py-12 md:px-10 md:py-16 lg:px-12">
          <nav className="mb-5 flex items-center gap-2 text-xs text-neutral-text-subtle"><Link to="/guest/home" className="hover:text-primary">Home</Link><span aria-hidden="true">/</span><span className="text-primary">Roadmaps</span></nav>
          <p className="text-xs font-semibold uppercase tracking-[.16em] text-clay">Choose a direction</p>
          <h1 className="hero-heading mt-3 text-4xl font-medium sm:text-5xl">Career roadmaps</h1>
          <p className="mt-4 max-w-2xl text-sm leading-6 text-neutral-text-subtle">Explore the skills and learning stages behind each career path. Start with what interests you and move forward one milestone at a time.</p>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-6 py-10 md:px-10 md:py-14 lg:px-12">
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div><h2 className="text-2xl font-medium">Available paths</h2><p className="mt-1 text-sm text-neutral-text-subtle">{loading ? 'Loading roadmaps…' : `${filtered.length} ${filtered.length === 1 ? 'roadmap' : 'roadmaps'}`}</p></div>
          <label className="flex w-full items-center gap-3 border border-neutral-border bg-white px-4 sm:max-w-sm"><span className="material-icons-round text-neutral-text-subtle" aria-hidden="true">search</span><input value={query} onChange={event => setQuery(event.target.value)} placeholder="Search career paths" className="min-w-0 flex-1 bg-transparent py-3 text-sm outline-none" aria-label="Search career paths" /></label>
        </div>

        {loading ? <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3" aria-label="Loading career roadmaps" aria-busy="true">{[0, 1, 2].map(index => <div key={index} className="border border-neutral-border bg-white p-5"><div className="skeleton h-36"/><div className="skeleton mt-5 h-6 w-2/3"/><div className="skeleton mt-3 h-4 w-full"/><div className="skeleton mt-2 h-4 w-4/5"/></div>)}</div> : error ? (
          <div className="border border-neutral-border bg-white p-8" role="alert"><h2 className="font-semibold">Roadmaps couldn’t be loaded.</h2><p className="mt-2 text-sm text-neutral-text-subtle">{error}</p><button type="button" onClick={() => { setLoading(true); setError(''); setAttempt(value => value + 1) }} className="mt-5 border border-primary px-4 py-2 text-sm font-semibold text-primary hover:bg-sage/40">Try again</button></div>
        ) : filtered.length ? (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {filtered.map((path, index) => <Link key={path._id} to={`/guest/roadmap/${path._id}`} className="path-card group border border-neutral-border bg-white">
              <div className="flex h-40 items-center justify-center overflow-hidden bg-sage/40 p-5">{imageFor(path) ? <img src={imageFor(path)} alt="" loading="lazy" className="h-full w-full object-contain mix-blend-multiply transition-transform duration-300 group-hover:scale-105" /> : <span className="material-icons-round text-4xl text-primary/60" aria-hidden="true">alt_route</span>}</div>
              <div className="p-5"><div className="flex items-center justify-between gap-3"><span className="text-[10px] font-semibold uppercase tracking-[.14em] text-clay">{path.category || 'Career path'}</span><span className="text-xs text-neutral-text-subtle">{String(index + 1).padStart(2, '0')}</span></div><h3 className="mt-2 text-xl font-medium group-hover:text-primary">{path.title}</h3><p className="mt-2 line-clamp-2 text-sm leading-6 text-neutral-text-subtle">{path.description}</p><div className="mt-5 flex items-center justify-between border-t border-neutral-border pt-4"><span className="text-xs text-neutral-text-subtle">{path.phases?.length || 0} learning milestones</span><span className="text-sm font-semibold text-primary">View route →</span></div></div>
            </Link>)}
          </div>
        ) : <div className="border border-neutral-border bg-white px-6 py-14 text-center"><span className="material-icons-round text-3xl text-neutral-text-subtle" aria-hidden="true">search_off</span><h2 className="mt-3 text-lg font-medium">No matching roadmaps</h2><p className="mt-2 text-sm text-neutral-text-subtle">Try a broader search or clear the search field.</p><button type="button" onClick={() => setQuery('')} className="mt-4 text-sm font-semibold text-primary hover:underline">Clear search</button></div>}
      </main>
      <GuestFooter />
    </div>
  )
}
