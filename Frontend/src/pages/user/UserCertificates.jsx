import { apiFetch } from '@/api';
import { useState, useEffect } from 'react'
import UserNavbar from '../../components/user/UserNavbar'
import UserFooter from '../../components/user/UserFooter'
import { Link } from 'react-router-dom'
import { getCoursePoster } from '../../utils/youtube'

export default function UserCertificates() {
  const [certs, setCerts] = useState(() => {
    try {
      const e = JSON.parse(sessionStorage.getItem('enrollments')) || []
      return e.filter(x => x.certificateAwarded)
    } catch { return [] }
  })
  const [loading, setLoading] = useState(() => {
    try { return Boolean(localStorage.getItem('token')) && sessionStorage.getItem('enrollments') === null } catch { return Boolean(localStorage.getItem('token')) }
  })
  const [error, setError] = useState(null)

  useEffect(() => {
    const token = localStorage.getItem('token')
    if (!token) return
    apiFetch('/api/user/dashboard', { headers: { 'Authorization': `Bearer ${token}` } })
      .then(r => r.json())
      .then(data => {
        const list = Array.isArray(data) ? data : []
        sessionStorage.setItem('enrollments', JSON.stringify(list))
        setCerts(list.filter(e => e.certificateAwarded))
      })
      .catch(err => { if (!certs.length) setError(err.message) })
      .finally(() => setLoading(false))
  }, [])

  return (
    <div className="flex min-h-screen flex-col bg-[var(--page-bg)] text-[var(--page-fg)] antialiased">
      <UserNavbar />

      <main className="mx-auto w-full max-w-7xl flex-grow px-6 py-10 md:px-10 lg:px-12">
        <header className="flex flex-col justify-between gap-4 border-b border-[var(--page-border)] pb-8 sm:flex-row sm:items-end">
          <div>
            <p className="editorial-kicker">Verified Credentials</p>
            <h1 className="mt-2 font-heading text-3xl font-semibold sm:text-4xl">My Certificates</h1>
            <p className="mt-2 text-sm text-[var(--page-subtle)]">
              3D credential cards featuring your completed course video posters and downloadable PDF certificates.
            </p>
          </div>
          {!loading && certs.length > 0 && (
            <span className="rounded-lg border border-primary/25 bg-sage px-4 py-2 text-xs font-bold uppercase tracking-[0.14em] text-primary">
              {certs.length} Earned
            </span>
          )}
        </header>

        <div className="mt-10">
          {error ? (
            <div className="mx-auto max-w-xl rounded-xl border border-rose-200 bg-rose-50 p-8 text-center">
              <span className="material-icons-round text-4xl text-rose-500">error_outline</span>
              <h2 className="mt-3 font-heading text-xl font-semibold text-rose-900">Failed to Load Certificates</h2>
              <p className="mt-1 text-sm text-rose-700">{error}</p>
              <button type="button" onClick={() => window.location.reload()} className="btn-primary mt-6">Retry</button>
            </div>
          ) : loading ? (
            <div className="grid gap-6 md:grid-cols-2">
              {[1, 2].map(i => <div key={i} className="skeleton h-72 rounded-xl" />)}
            </div>
          ) : certs.length > 0 ? (
            <div className="grid gap-8 md:grid-cols-2">
              {certs.map((enroll) => {
                const path = enroll.careerPath
                const poster = getCoursePoster(path)
                return (
                  <div key={enroll._id} className="poster-3d-wrap">
                    <article className="poster-3d-card overflow-hidden rounded-2xl border border-[var(--page-border)] bg-[var(--page-card)] shadow-[var(--shadow-paper)]">
                      {/* 3D YouTube Video Poster Header */}
                      <div className="relative h-52 overflow-hidden bg-[#0d1221] text-white">
                        {poster && (
                          <img
                            src={poster}
                            alt={path?.title || 'Course poster'}
                            referrerPolicy="no-referrer"
                            className="h-full w-full object-cover opacity-55"
                          />
                        )}
                        <div className="absolute inset-0 bg-gradient-to-t from-[#0d1221] via-[#0d1221]/60 to-transparent" />

                        <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 p-6">
                          <div>
                            <span className="inline-flex items-center gap-1.5 rounded-md bg-emerald-500/20 px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.16em] text-emerald-300 backdrop-blur-sm">
                              <span className="material-icons-round text-xs">verified</span>
                              Certificate Earned
                            </span>
                            <h2 className="mt-2 font-heading text-2xl font-semibold leading-tight text-white">
                              {path?.title || 'Career Path'}
                            </h2>
                          </div>
                          <span className="material-icons-round text-4xl text-[#f0a896]">workspace_premium</span>
                        </div>
                      </div>

                      <div className="p-6">
                        <div className="flex items-center justify-between gap-4 border-b border-[var(--page-border)] pb-4">
                          <div>
                            <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[var(--page-subtle)]">Certificate ID</p>
                            <p className="mt-1 font-mono text-sm font-bold text-primary">PP-{String(enroll._id).slice(-6).toUpperCase()}</p>
                          </div>
                          <div className="text-center">
                            <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[var(--page-subtle)]">Quiz Avg</p>
                            <p className="mt-1 text-sm font-bold text-emerald-600">{enroll.averageQuizScore || 100}%</p>
                          </div>
                          <div className="text-right">
                            <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[var(--page-subtle)]">Issued</p>
                            <p className="mt-1 text-sm font-semibold">
                              {new Date(enroll.updatedAt || enroll.createdAt).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })}
                            </p>
                          </div>
                        </div>
                        <Link
                          to={`/certificate?title=${encodeURIComponent(path?.title || 'Career Path')}`}
                          className="btn-primary mt-5 w-full"
                        >
                          <span className="material-icons-round text-base">download</span>
                          View &amp; Download Certificate
                        </Link>
                      </div>
                    </article>
                  </div>
                )
              })}
            </div>
          ) : (
            <div className="rounded-xl border border-[var(--page-border)] bg-[var(--page-card)] py-20 text-center">
              <span className="material-icons-round text-5xl text-[var(--page-subtle)]">workspace_premium</span>
              <h2 className="mt-4 font-heading text-2xl font-semibold">No certificates yet</h2>
              <p className="mt-2 text-sm text-[var(--page-subtle)]">Complete a career path and pass its weekly quizzes (60%+ average) to earn your 3D certificate card.</p>
              <Link to="/workspace/career-paths" className="btn-primary mt-6">
                Explore Courses →
              </Link>
            </div>
          )}
        </div>
      </main>

      <UserFooter />
    </div>
  )
}
