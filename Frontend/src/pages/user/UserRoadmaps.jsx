import { apiFetch } from '@/api';
import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import UserNavbar from '../../components/user/UserNavbar'
import UserFooter from '../../components/user/UserFooter'

export default function UserRoadmaps() {
  const [enrollments, setEnrollments] = useState([]);
  const [loading, setLoading] = useState(() => Boolean(localStorage.getItem('token')));

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) return;

    const fetchDashboard = async () => {
      try {
        const res = await apiFetch('/api/user/dashboard', {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        const data = await res.json();
        setEnrollments(Array.isArray(data) ? data : []);
      } catch (err) {
        console.error(err);
      }
      setLoading(false);
    };
    fetchDashboard();
  }, []);

  const totalProgress = enrollments.length > 0
    ? Math.round(enrollments.reduce((sum, e) => sum + (e.progress || 0), 0) / enrollments.length)
    : 0;

  return (
    <div className="cerebral-grid flex min-h-screen flex-col bg-[var(--page-bg)] text-[var(--page-fg)] antialiased">
      <UserNavbar />

      <section className="cerebral-dark border-b border-white/10 py-12 md:py-16">
        <div className="mx-auto flex max-w-7xl flex-col justify-between gap-6 px-6 sm:flex-row sm:items-end md:px-10 lg:px-12">
          <div>
            <p className="font-mono-label text-[#D7F36B]">ENROLLED CURRICULUM · PROGRESS TRACKER</p>
            <h1 className="mt-3 font-display text-4xl font-extrabold tracking-tight text-white sm:text-5xl">
              My Learning <span className="font-serif-accent font-normal text-[#FF6A2B]">Paths.</span>
            </h1>
            <p className="mt-3 max-w-2xl text-sm leading-6 text-white/75 sm:text-base">
              Track your enrolled courses, completed stages, verified video lessons, and quiz progress in one place.
            </p>
          </div>
          <Link to="/workspace/career-paths" className="inline-flex h-11 shrink-0 items-center gap-2 rounded-full bg-[#FF6A2B] px-6 text-sm font-bold text-white shadow-md transition hover:bg-[#E24F12]">
            <span className="material-icons-round text-base">explore</span>
            Explore Courses
          </Link>
        </div>
      </section>

      <main className="mx-auto w-full max-w-7xl flex-1 px-6 py-10 md:px-10 lg:px-12">
        {/* Summary Ledger */}
        <section className="grid gap-4 sm:grid-cols-3">
          <div className="cerebral-card rounded-3xl border border-[var(--line)] bg-[var(--surface)] p-6 shadow-[var(--shadow-paper)]">
            <p className="font-mono-label text-[10px] text-[var(--ink-soft)]">Enrolled Paths</p>
            <p className="mt-2 font-display text-3xl font-extrabold">{loading ? '—' : enrollments.length}</p>
          </div>
          <div className="cerebral-card rounded-3xl border border-[#1F9D6B]/30 bg-[#D7F36B]/20 p-6 shadow-[var(--shadow-paper)]">
            <p className="font-mono-label text-[10px] text-[var(--ink-soft)]">Completed</p>
            <p className="mt-2 font-display text-3xl font-extrabold text-[#1F9D6B]">
              {loading ? '—' : enrollments.filter(e => e.progress === 100).length}
            </p>
          </div>
          <div className="cerebral-card rounded-3xl border border-[#5B3DF0]/30 bg-[#5B3DF0]/10 p-6 shadow-[var(--shadow-paper)]">
            <p className="font-mono-label text-[10px] text-[var(--ink-soft)]">Avg. Progress</p>
            <p className="mt-2 font-display text-3xl font-extrabold text-[#5B3DF0]">{loading ? '—' : `${totalProgress}%`}</p>
          </div>
        </section>

        {/* Enrolled Paths List */}
        <section className="mt-8 space-y-4">
          {loading ? (
            [1, 2, 3].map(i => <div key={i} className="skeleton h-28 rounded-xl" />)
          ) : enrollments.length > 0 ? (
            enrollments.map((enroll) => {
              const path = enroll.careerPath;
              return (
                <div
                  key={enroll._id}
                  className="flex flex-col justify-between gap-6 rounded-xl border border-[var(--page-border)] bg-[var(--page-card)] p-6 transition hover:border-primary/40 md:flex-row md:items-center"
                >
                  <div className="flex items-center gap-5 flex-1 min-w-0">
                    <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-[var(--page-border)] bg-[var(--page-muted)] text-primary">
                      {path?.image ? (
                        <img src={path.image} className="h-full w-full object-cover" alt={path?.title} />
                      ) : (
                        <span className="material-icons-round text-2xl">alt_route</span>
                      )}
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2.5">
                        <h2 className="truncate font-heading text-xl font-semibold">{path?.title || 'Career Path'}</h2>
                        <span className="rounded-md bg-sage px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-[0.12em] text-primary">
                          {enroll.progress === 100 ? 'Completed' : `${Math.round(enroll.progress || 0)}% Done`}
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-[var(--page-subtle)]">
                        {path?.phases?.length || 0} Stages · {enroll.completedPhases?.length || 0} completed
                      </p>
                      <div className="progress-bar mt-3 max-w-sm">
                        <div className="progress-fill" style={{ width: `${enroll.progress || 0}%` }} />
                      </div>
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center gap-3">
                    <Link
                      to={`/workspace/progress/${path?._id}`}
                      className="btn-primary py-2.5"
                    >
                      Continue Learning →
                    </Link>
                  </div>
                </div>
              );
            })
          ) : (
            <div className="rounded-xl border border-[var(--page-border)] bg-[var(--page-card)] py-16 text-center">
              <span className="material-icons-round text-5xl text-[var(--page-subtle)]">alt_route</span>
              <h2 className="mt-4 font-heading text-2xl font-semibold">No enrolled roadmaps yet</h2>
              <p className="mt-2 text-sm text-[var(--page-subtle)]">Browse our curated career paths and enroll to begin tracking your progress.</p>
              <Link to="/workspace/career-paths" className="btn-primary mt-6">
                Browse Courses →
              </Link>
            </div>
          )}
        </section>
      </main>

      <UserFooter />
    </div>
  );
}
