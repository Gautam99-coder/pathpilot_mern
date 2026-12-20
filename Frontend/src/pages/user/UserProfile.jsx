import { apiFetch } from '@/api';
import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import UserNavbar from '../../components/user/UserNavbar'
import UserFooter from '../../components/user/UserFooter'

export default function UserProfile() {
  const [profile, setProfile] = useState(() => {
    try { return JSON.parse(sessionStorage.getItem('profile')) } catch { return null }
  })
  const [enrollments, setEnrollments] = useState(() => {
    try { return JSON.parse(sessionStorage.getItem('enrollments')) || [] } catch { return [] }
  })
  const [loading, setLoading] = useState(() => {
    try { return sessionStorage.getItem('profile') === null } catch { return true }
  })
  const [error, setError] = useState(null)

  useEffect(() => {
    const token = localStorage.getItem('token')
    if (!token) { setLoading(false); return }
    const fetchData = async () => {
      try {
        const [profileRes, enrollRes] = await Promise.all([
          apiFetch('/api/auth/profile', { headers: { 'Authorization': `Bearer ${token}` } }),
          apiFetch('/api/user/dashboard', { headers: { 'Authorization': `Bearer ${token}` } })
        ])
        if (!profileRes.ok || !enrollRes.ok) throw new Error("Failed to fetch data")
        const profileData = await profileRes.json()
        const enrollData = await enrollRes.json()
        setProfile(profileData)
        setEnrollments(Array.isArray(enrollData) ? enrollData : [])
        sessionStorage.setItem('profile', JSON.stringify(profileData))
        sessionStorage.setItem('enrollments', JSON.stringify(Array.isArray(enrollData) ? enrollData : []))
      } catch (err) {
        if (!profile) setError(err.message)
      }
      setLoading(false)
    }
    fetchData()
  }, [])

  const initials = profile?.name
    ? profile.name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)
    : 'PP'

  return (
    <div className="flex min-h-screen flex-col bg-[var(--page-bg)] text-[var(--page-fg)] antialiased">
      <UserNavbar />

      <main className="mx-auto w-full max-w-7xl flex-grow px-6 py-10 md:px-10 lg:px-12">
        {/* Profile Header */}
        <section className="flex flex-col justify-between gap-6 rounded-xl border border-[var(--page-border)] bg-[var(--page-card)] p-6 sm:flex-row sm:items-center sm:p-8">
          <div className="flex items-center gap-5">
            <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-xl border border-[var(--page-border)] bg-sage flex items-center justify-center text-2xl font-bold text-primary">
              {loading ? '...' : profile?.avatar ? (
                <img src={profile.avatar} alt="profile" className="h-full w-full object-cover" />
              ) : initials}
            </div>

            <div>
              <p className="editorial-kicker">Learner Profile</p>
              <h1 className="mt-1 font-heading text-2xl font-semibold sm:text-3xl">
                {loading ? 'Loading...' : profile?.name || 'User'}
              </h1>
              <p className="mt-0.5 text-sm text-[var(--page-subtle)]">{profile?.email || ''}</p>
              <div className="mt-3 flex flex-wrap items-center gap-4 text-xs text-[var(--page-subtle)]">
                {profile?.location && (
                  <span className="flex items-center gap-1">
                    <span className="material-icons-round text-sm">location_on</span>
                    {profile.location}
                  </span>
                )}
                {profile?.bio && (
                  <span className="flex items-center gap-1">
                    <span className="material-icons-round text-sm">info</span>
                    {profile.bio.slice(0, 60)}{profile.bio.length > 60 ? '...' : ''}
                  </span>
                )}
              </div>
            </div>
          </div>

          <Link to="/workspace/settings" className="btn-secondary shrink-0">
            Edit Profile
          </Link>
        </section>

        {/* Learning Journey */}
        <section className="mt-10">
          <div className="mb-6 flex items-end justify-between border-b border-[var(--page-border)] pb-4">
            <div>
              <p className="editorial-kicker">Progress Overview</p>
              <h2 className="mt-1 font-heading text-2xl font-semibold">My Learning Journey</h2>
            </div>
            <Link to="/workspace/career-paths" className="text-sm font-semibold text-primary hover:underline">
              Explore New Paths →
            </Link>
          </div>

          {error ? (
            <div className="rounded-xl border border-rose-200 bg-rose-50 p-8 text-center">
              <span className="material-icons-round text-4xl text-rose-500">error_outline</span>
              <h3 className="mt-3 font-heading text-xl font-semibold text-rose-900">Data Fetch Error</h3>
              <p className="mt-1 text-sm text-rose-700">{error}</p>
              <button type="button" onClick={() => window.location.reload()} className="btn-primary mt-5">Retry</button>
            </div>
          ) : loading ? (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {[1, 2, 3].map(i => <div key={i} className="skeleton h-64 rounded-xl" />)}
            </div>
          ) : enrollments.length === 0 ? (
            <div className="rounded-xl border border-[var(--page-border)] bg-[var(--page-card)] py-16 text-center">
              <span className="material-icons-round text-5xl text-[var(--page-subtle)]">school</span>
              <h3 className="mt-4 font-heading text-2xl font-semibold">No courses yet</h3>
              <p className="mx-auto mt-2 max-w-xs text-sm text-[var(--page-subtle)]">
                Start your learning journey by enrolling in a career path.
              </p>
              <Link to="/workspace/career-paths" className="btn-primary mt-6">
                Browse Career Paths →
              </Link>
            </div>
          ) : (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {enrollments.map((enroll, i) => {
                const path = enroll.careerPath
                const progress = enroll.progress || 0
                return (
                  <div
                    key={enroll._id || i}
                    className="path-card flex flex-col overflow-hidden rounded-xl border border-[var(--page-border)] bg-[var(--page-card)]"
                  >
                    <div className="relative flex h-40 items-center justify-center overflow-hidden bg-[var(--page-muted)]">
                      {path?.image ? (
                        <img src={path.image} alt={path.title} className="h-full w-full object-cover" />
                      ) : (
                        <span className="material-icons-round text-4xl text-primary/40">alt_route</span>
                      )}
                      <span className="absolute right-3 top-3 rounded-md bg-[#0d1221]/85 px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-white">
                        {progress === 100 ? 'Completed' : 'Active'}
                      </span>
                    </div>

                    <div className="flex flex-1 flex-col justify-between p-6">
                      <div>
                        <h3 className="font-heading text-xl font-semibold">{path?.title || 'Career Path'}</h3>
                        <div className="progress-bar mt-4">
                          <div className="progress-fill" style={{ width: `${progress}%` }} />
                        </div>
                        <div className="mt-2 flex justify-between text-xs text-[var(--page-subtle)]">
                          <span>{Math.round(progress)}% complete</span>
                          <span>{path?.phases?.length || 0} Stages</span>
                        </div>
                      </div>

                      <Link
                        to={`/workspace/progress/${path?._id}`}
                        className="btn-secondary mt-6 w-full py-2.5"
                      >
                        Continue Journey →
                      </Link>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </section>
      </main>

      <UserFooter />
    </div>
  );
}
