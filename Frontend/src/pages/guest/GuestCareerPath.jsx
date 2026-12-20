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
  const [selectedCategory, setSelectedCategory] = useState('All')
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

  const categories = useMemo(() => {
    const cats = new Set(paths.map(p => p.category).filter(Boolean))
    return ['All', ...Array.from(cats)]
  }, [paths])

  const filtered = useMemo(() => {
    return paths.filter(path => {
      const matchesQuery = `${path.title} ${path.description} ${path.category}`.toLowerCase().includes(query.toLowerCase())
      const matchesCategory = selectedCategory === 'All' || path.category === selectedCategory
      return matchesQuery && matchesCategory
    })
  }, [paths, query, selectedCategory])

  return (
    <div className="cerebral-grid min-h-screen bg-[var(--page-bg)] text-[var(--page-fg)]">
      <GuestNavbar />

      <header className="cerebral-dark border-b border-white/10">
        <div className="mx-auto max-w-7xl px-6 py-12 md:px-10 md:py-16 lg:px-12">
          <nav className="mb-5 flex items-center gap-2 text-xs text-white/65">
            <Link to="/" className="hover:text-[#D7F36B]">Home</Link>
            <span aria-hidden="true">/</span>
            <span className="font-semibold text-[#D7F36B]">Explore Courses &amp; Roadmaps</span>
          </nav>
          <p className="font-mono-label text-[#D7F36B]">CURATED CURRICULUM CATALOG</p>
          <h1 className="hero-heading mt-3 font-display text-4xl font-extrabold tracking-tight text-white sm:text-5xl">
            Career roadmaps &amp; <span className="font-serif-accent font-normal text-[#FF6A2B]">courses.</span>
          </h1>
          <p className="mt-4 max-w-2xl text-sm leading-6 text-white/75 sm:text-base">
            Every path is structured into sequential stages with verified YouTube lessons, study materials, and quizzes.
          </p>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-6 py-10 md:px-10 md:py-14 lg:px-12">
        <div className="mb-8 flex flex-col justify-between gap-4 border-b border-[var(--page-border)] pb-6 lg:flex-row lg:items-center">
          <div className="flex flex-wrap items-center gap-2">
            {categories.map(cat => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition ${
                  selectedCategory === cat
                    ? 'bg-primary text-white'
                    : 'border border-[var(--page-border)] bg-[var(--page-card)] text-[var(--page-subtle)] hover:border-primary hover:text-primary'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <label className="flex w-full items-center gap-3 rounded-lg border border-[var(--page-border)] bg-[var(--page-card)] px-4 lg:max-w-sm">
            <span className="material-icons-round text-lg text-[var(--page-subtle)]" aria-hidden="true">search</span>
            <input
              value={query}
              onChange={event => setQuery(event.target.value)}
              placeholder="Filter by skill, title, or topic..."
              className="min-w-0 flex-1 bg-transparent py-2.5 text-sm outline-none"
              aria-label="Search career paths"
            />
          </label>
        </div>

        {loading ? (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3" aria-label="Loading career roadmaps" aria-busy="true">
            {[0, 1, 2].map(index => (
              <div key={index} className="rounded-xl border border-[var(--page-border)] bg-[var(--page-card)] p-5">
                <div className="skeleton h-40 rounded-lg" />
                <div className="skeleton mt-5 h-6 w-2/3" />
                <div className="skeleton mt-3 h-4 w-full" />
                <div className="skeleton mt-2 h-4 w-4/5" />
              </div>
            ))}
          </div>
        ) : error ? (
          <div className="rounded-xl border border-[var(--page-border)] bg-[var(--page-card)] p-8" role="alert">
            <h2 className="font-heading text-xl font-semibold">Roadmaps couldn’t be loaded.</h2>
            <p className="mt-2 text-sm text-[var(--page-subtle)]">{error}</p>
            <button
              type="button"
              onClick={() => { setLoading(true); setError(''); setAttempt(value => value + 1) }}
              className="btn-secondary mt-5"
            >
              Try again
            </button>
          </div>
        ) : filtered.length ? (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filtered.map((path, index) => (
              <Link
                key={path._id}
                to={`/roadmap/${path._id}`}
                className="path-card group flex flex-col justify-between overflow-hidden rounded-xl border border-[var(--page-border)] bg-[var(--page-card)]"
              >
                <div className="relative flex h-44 items-center justify-center overflow-hidden bg-[var(--page-muted)]">
                  <span className="material-icons-round text-4xl text-primary/35" aria-hidden="true">alt_route</span>
                  {imageFor(path) && (
                    <img
                      src={imageFor(path)}
                      alt={path.title}
                      loading="lazy"
                      referrerPolicy="no-referrer"
                      onError={e => { e.currentTarget.style.display = 'none' }}
                      className="absolute inset-0 h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                  )}
                </div>

                <div className="flex flex-1 flex-col justify-between p-6">
                  <div>
                    <div className="flex items-center justify-between gap-3">
                      <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-clay">
                        {path.category || 'Career Path'}
                      </span>
                      <span className="font-mono text-xs text-[var(--page-subtle)]">
                        {String(index + 1).padStart(2, '0')}
                      </span>
                    </div>
                    <h3 className="mt-2 font-heading text-xl font-semibold group-hover:text-primary">
                      {path.title}
                    </h3>
                    <p className="mt-2 line-clamp-2 text-sm leading-6 text-[var(--page-subtle)]">
                      {path.description}
                    </p>
                  </div>

                  <div className="mt-5 flex items-center justify-between border-t border-[var(--page-border)] pt-4 text-xs">
                    <span className="text-[var(--page-subtle)]">
                      {path.phases?.length || 0} stages
                    </span>
                    <span className="font-semibold text-primary">Explore route →</span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <div className="rounded-xl border border-[var(--page-border)] bg-[var(--page-card)] px-6 py-16 text-center">
            <span className="material-icons-round text-3xl text-[var(--page-subtle)]" aria-hidden="true">search_off</span>
            <h2 className="mt-3 font-heading text-xl font-semibold">No matching roadmaps</h2>
            <p className="mt-2 text-sm text-[var(--page-subtle)]">
              Try another keyword, or suggest a new course topic to our curriculum team.
            </p>
            <div className="mt-5 flex justify-center gap-3">
              <button type="button" onClick={() => { setQuery(''); setSelectedCategory('All') }} className="btn-secondary">
                Clear filters
              </button>
              <Link to="/contact" className="btn-primary">
                Suggest a course
              </Link>
            </div>
          </div>
        )}
      </main>

      <GuestFooter />
    </div>
  )
}
