import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { apiFetch } from '../../api'

export default function UserCareerDiscovery() {
  const navigate = useNavigate()
  const [profile, setProfile] = useState(null)
  const [categories, setCategories] = useState([])
  const [stream, setStream] = useState('')
  const [interests, setInterests] = useState('')
  const [query, setQuery] = useState('')
  const [results, setResults] = useState([])
  const [disclaimer, setDisclaimer] = useState('')
  const [loading, setLoading] = useState(false)
  const [generatingGoal, setGeneratingGoal] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    const token = localStorage.getItem('token')
    const headers = token ? { Authorization: `Bearer ${token}` } : {}
    Promise.all([
      apiFetch('/api/career/categories').then((r) => (r.ok ? r.json() : [])),
      apiFetch('/api/career/profile', { headers }).then((r) => (r.ok ? r.json() : null))
    ])
      .then(([cats, prof]) => {
        setCategories(Array.isArray(cats) ? cats : [])
        if (prof) {
          setProfile(prof)
          setStream(prof.stream || '')
          setInterests((prof.interests || []).join(', '))
        }
      })
      .catch(() => {})
  }, [])

  const handleDiscover = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    setResults([])

    try {
      const token = localStorage.getItem('token')
      const res = await apiFetch('/api/career/discover', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          stream,
          interests: interests.split(',').map((s) => s.trim()).filter(Boolean),
          query
        })
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(data.message || 'Career discovery failed.')
      setResults(data.recommendations || [])
      setDisclaimer(data.disclaimer || '')
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const handleGenerateRoadmap = async (rec) => {
    setGeneratingGoal(rec.title)
    setError('')
    try {
      const token = localStorage.getItem('token')
      const res = await apiFetch('/api/career/roadmap/generate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          careerGoal: rec.title,
          stream: rec.stream || stream,
          careerPathId: rec.matchedPathId || undefined,
          targetTimeline: profile?.targetTimeline || '6 months'
        })
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(data.message || 'Could not generate roadmap.')
      navigate('/workspace/my-plan')
    } catch (err) {
      setError(err.message)
    } finally {
      setGeneratingGoal('')
    }
  }

  return (
    <div className="cerebral-grid min-h-screen">
      <section className="cerebral-dark border-b border-white/10 py-10 md:py-14">
        <div className="mx-auto flex max-w-6xl flex-wrap items-end justify-between gap-4 px-5 sm:px-8">
          <div>
            <p className="font-mono-label text-[#D7F36B]">STEP 1 · AI CAREER EXPLORER</p>
            <h1 className="mt-2 font-display text-3xl font-extrabold tracking-tight text-white sm:text-5xl">
              Discover &amp; compare <span className="font-serif-accent font-normal text-[#FF6A2B]">careers.</span>
            </h1>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-white/75 sm:text-base">
              Not sure which career fits you? Enter your stream and interests—AI will compare realistic options, required qualifications, and skills before you build a study plan.
            </p>
          </div>
          <Link
            to="/workspace/onboarding"
            className="inline-flex h-10 items-center gap-2 rounded-full border border-white/25 bg-white/10 px-5 text-xs font-bold text-white transition hover:bg-white/20"
          >
            <span className="material-icons-round text-base text-[#D7F36B]">tune</span>
            {profile?.onboardingCompleted ? 'Edit Career Profile' : 'Complete Onboarding'}
          </Link>
        </div>
      </section>

      <div className="mx-auto max-w-6xl px-5 py-8 sm:px-8 sm:py-10">
        <form onSubmit={handleDiscover} className="rounded-3xl border border-[var(--line)] bg-[var(--surface)] p-6 shadow-[var(--shadow-paper)]">
        <div className="grid gap-4 md:grid-cols-3">
          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[var(--page-subtle)]">
              Academic stream
            </label>
            <select className="input-modern" value={stream} onChange={(e) => setStream(e.target.value)}>
              <option value="">Any stream</option>
              {categories.map((cat) => (
                <option key={cat.slug || cat.name} value={cat.name}>{cat.name}</option>
              ))}
            </select>
          </div>
          <div className="md:col-span-2">
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[var(--page-subtle)]">
              Interests (comma-separated)
            </label>
            <input
              type="text"
              className="input-modern"
              placeholder="e.g., Clinical research, Corporate law, Investment banking, Product design"
              value={interests}
              onChange={(e) => setInterests(e.target.value)}
            />
          </div>
        </div>

        <div className="mt-4">
          <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[var(--page-subtle)]">
            Optional question or constraint
          </label>
          <input
            type="text"
            className="input-modern"
            placeholder="e.g., Careers after Class 12 Commerce without heavy coding, or government exams after graduation"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
          <span className="text-xs text-[var(--page-subtle)]">
            Powered by Groq AI · Always verify official eligibility rules on authority websites.
          </span>
          <button type="submit" disabled={loading} className="btn-primary">
            {loading ? 'Analyzing...' : 'Discover Career Options'}
            <span className="material-icons-round text-base">auto_awesome</span>
          </button>
        </div>
      </form>

      {error && (
        <div className="mt-6 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {error}
        </div>
      )}

      {loading && (
        <div className="mt-8 grid gap-5 md:grid-cols-2">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="skeleton h-64 rounded-2xl" />
          ))}
        </div>
      )}

      {!loading && results.length > 0 && (
        <div className="mt-8 space-y-6">
          {disclaimer && (
            <div className="rounded-xl border border-[var(--page-border)] bg-[var(--page-muted)] px-4 py-3 text-xs text-[var(--page-subtle)]">
              {disclaimer}
            </div>
          )}

          <div className="grid gap-5 md:grid-cols-2">
            {results.map((rec, idx) => (
              <article
                key={`${rec.title}-${idx}`}
                className="path-card flex flex-col justify-between rounded-2xl border border-[var(--page-border)] bg-[var(--page-card)] p-6"
              >
                <div>
                  <span className="inline-block rounded-full bg-sage px-2.5 py-0.5 text-[11px] font-semibold text-primary">
                    {rec.stream}
                  </span>
                  <h2 className="mt-3 text-xl font-semibold text-[var(--page-fg)]">{rec.title}</h2>
                  <p className="mt-2 text-sm leading-relaxed text-[var(--page-subtle)]">{rec.overview}</p>

                  {rec.requiredQualifications?.length > 0 && (
                    <div className="mt-4">
                      <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--page-subtle)]">
                        Qualifications
                      </h3>
                      <ul className="mt-1.5 list-disc space-y-1 pl-4 text-sm text-[var(--page-fg)]">
                        {rec.requiredQualifications.map((q, i) => <li key={i}>{q}</li>)}
                      </ul>
                    </div>
                  )}

                  {rec.importantSkills?.length > 0 && (
                    <div className="mt-4 flex flex-wrap gap-1.5">
                      {rec.importantSkills.map((skill, i) => (
                        <span
                          key={i}
                          className="rounded-md border border-[var(--page-border)] bg-[var(--page-muted)] px-2 py-0.5 text-xs text-[var(--page-fg)]"
                        >
                          {skill}
                        </span>
                      ))}
                    </div>
                  )}

                  {rec.entranceExams?.length > 0 && (
                    <p className="mt-4 text-xs text-[var(--page-subtle)]">
                      <strong className="text-[var(--page-fg)]">Relevant exams:</strong> {rec.entranceExams.join(', ')}
                    </p>
                  )}

                  {rec.nextSteps?.length > 0 && (
                    <div className="mt-4">
                      <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--page-subtle)]">
                        Next steps
                      </h3>
                      <ol className="mt-1.5 list-decimal space-y-1 pl-4 text-sm text-[var(--page-fg)]">
                        {rec.nextSteps.map((s, i) => <li key={i}>{s}</li>)}
                      </ol>
                    </div>
                  )}
                </div>

                <div className="mt-6 flex flex-wrap gap-2.5 border-t border-[var(--page-border)] pt-4">
                  <button
                    type="button"
                    onClick={() => handleGenerateRoadmap(rec)}
                    disabled={generatingGoal === rec.title}
                    className="btn-primary flex-1 text-xs"
                  >
                    {generatingGoal === rec.title ? 'Building Roadmap...' : 'Build Personalized Roadmap'}
                  </button>
                  {rec.matchedPathId && (
                    <Link to={`/workspace/course/${rec.matchedPathId}`} className="btn-secondary text-xs">
                      View Course
                    </Link>
                  )}
                </div>
              </article>
            ))}
          </div>
        </div>
      )}

      {!loading && results.length === 0 && !error && (
        <div className="mt-8 rounded-2xl border border-dashed border-[var(--page-border)] bg-[var(--page-card)] p-10 text-center">
          <span className="material-icons-round text-4xl text-primary/60">explore</span>
          <h2 className="mt-3 text-lg font-semibold text-[var(--page-fg)]">No recommendations yet</h2>
          <p className="mt-1 text-sm text-[var(--page-subtle)]">
            Enter your stream or interests above and let PathPilot surface structured career options.
          </p>
        </div>
      )}
      </div>
    </div>
  )
}
