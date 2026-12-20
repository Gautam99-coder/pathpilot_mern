import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ExternalLink, ShieldCheck, Search } from 'lucide-react'
import { apiFetch } from '@/api'
import GuestNavbar from '../guest/GuestNavbar'
import GuestFooter from '../guest/GuestFooter'
import UserNavbar from '../user/UserNavbar'
import UserFooter from '../user/UserFooter'
import { EmptyState, SectionHeader, Skeleton, Tag } from '../ui'

const TYPES = ['All', 'course', 'video', 'official-site', 'documentation', 'book', 'exam-resource']

export default function ResourceLibraryPage({ authenticated = false }) {
  const Navbar = authenticated ? UserNavbar : GuestNavbar
  const Footer = authenticated ? UserFooter : GuestFooter

  const [resources, setResources] = useState([])
  const [streams, setStreams] = useState(['All'])
  const [search, setSearch] = useState('')
  const [stream, setStream] = useState('All')
  const [type, setType] = useState('All')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    apiFetch('/api/career/categories')
      .then((r) => (r.ok ? r.json() : []))
      .then((data) => {
        if (Array.isArray(data) && data.length) {
          setStreams(['All', ...data.map((c) => c.name)])
        }
      })
      .catch(() => {})
  }, [])

  useEffect(() => {
    const controller = new AbortController()
    const qs = new URLSearchParams()
    if (search.trim()) qs.set('search', search.trim())
    if (stream !== 'All') qs.set('stream', stream)
    if (type !== 'All') qs.set('type', type)
    qs.set('limit', '50')

    apiFetch(`/api/resources?${qs.toString()}`, { signal: controller.signal })
      .then(async (res) => {
        if (!res.ok) throw new Error('Could not load resources.')
        return res.json()
      })
      .then((data) => {
        setResources(Array.isArray(data?.items) ? data.items : [])
        setError('')
      })
      .catch((err) => {
        if (err.name !== 'AbortError') setError(err.message)
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false)
      })

    return () => controller.abort()
  }, [search, stream, type])

  return (
    <div className="cerebral-grid flex min-h-screen flex-col bg-[var(--paper)] text-[var(--ink)]">
      <Navbar />

      <section className="cerebral-dark border-b border-white/10 py-12 md:py-16">
        <div className="mx-auto max-w-[1400px] px-6 md:px-10 lg:px-14">
          <p className="font-mono-label text-[#D7F36B]">REFERENCE LIBRARY · 100% FREE &amp; CREDITED</p>
          <h1 className="mt-3 font-display text-4xl font-extrabold tracking-tight text-white sm:text-5xl">
            Free curated <span className="font-serif-accent font-normal text-[#FF6A2B]">resources.</span>
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-white/75 sm:text-base">
            Original courses, verified YouTube lectures, official portals, documentation, books, and exam guides organized across every academic stream.
          </p>
        </div>
      </section>

      <main className="mx-auto w-full max-w-[1400px] flex-1 px-6 py-10 md:px-10 lg:px-14">
        {/* Filter Bar */}
        <div className="rounded-3xl border border-[var(--line)] bg-[var(--surface)] p-4 shadow-[var(--shadow-paper)] sm:p-5">
          <div className="grid gap-3 md:grid-cols-[1.6fr_0.85fr_0.75fr]">
            <label className="relative flex min-w-0 items-center">
              <Search className="pointer-events-none absolute left-3.5 h-4 w-4 text-[var(--ink-soft)]" strokeWidth={1.75} />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search titles, sources, or topics..."
                className="input-modern w-full rounded-xl !pl-10"
                aria-label="Search free resources"
              />
            </label>

            <select
              value={stream}
              onChange={(e) => setStream(e.target.value)}
              className="input-modern w-full rounded-xl"
              aria-label="Filter by stream"
            >
              {streams.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>

            <select
              value={type}
              onChange={(e) => setType(e.target.value)}
              className="input-modern w-full rounded-xl"
              aria-label="Filter by resource type"
            >
              {TYPES.map((t) => (
                <option key={t} value={t}>{t === 'All' ? 'All types' : t.replace('-', ' ')}</option>
              ))}
            </select>
          </div>
        </div>

        {error && (
          <div className="mt-6 rounded-[4px] border-l-2 border-[var(--danger)] bg-[var(--surface)] px-4 py-3 text-sm text-[var(--danger)]">
            {error}
          </div>
        )}

        {loading ? (
          <div className="mt-8 space-y-3">
            {[1, 2, 3, 4].map((i) => <Skeleton key={i} className="h-20 w-full" />)}
          </div>
        ) : resources.length === 0 ? (
          <div className="mt-10">
            <EmptyState
              kicker="LIBRARY CATALOG"
              title="No standalone resources match yet"
              description="Course-linked study guides and curated videos are available directly inside each career roadmap stage."
              action={
                <Link
                  to={authenticated ? '/workspace/career-paths' : '/career-paths'}
                  className="btn-primary"
                >
                  Browse Career Roadmaps
                </Link>
              }
            />
          </div>
        ) : (
          <div className="mt-6 divide-y divide-[var(--line)] border-b border-[var(--line)]">
            {resources.map((item) => (
              <article
                key={item._id}
                className="grid items-center gap-4 py-5 transition-colors hover:bg-[var(--paper-2)]/40 md:grid-cols-[1fr_auto]"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <Tag tone="signal">{item.type?.replace('-', ' ') || 'link'}</Tag>
                    <Tag>{item.stream || 'General'}</Tag>
                    {item.verificationStatus === 'verified' && (
                      <Tag tone="success">
                        <ShieldCheck className="h-3 w-3" strokeWidth={1.75} /> Verified
                      </Tag>
                    )}
                  </div>
                  <h2 className="mt-2 font-display text-xl font-bold text-[var(--ink)]">{item.title}</h2>
                  <p className="mt-1 text-sm text-[var(--ink-soft)]">{item.description}</p>
                  <p className="font-mono-label mt-1.5 text-[10px] text-[var(--ink-soft)]">
                    SOURCE: {item.source}
                  </p>
                </div>

                <a
                  href={item.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-secondary shrink-0 text-xs"
                >
                  Open <ExternalLink className="h-3.5 w-3.5" strokeWidth={1.5} />
                </a>
              </article>
            ))}
          </div>
        )}
      </main>

      <Footer />
    </div>
  )
}
