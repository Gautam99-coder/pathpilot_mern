import { apiFetch } from '@/api';
import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import AdminSidebar from '../../components/admin/AdminSidebar';

export default function AdminCourses() {
  const [enrollments, setEnrollments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchEnrollments();
  }, []);

  const fetchEnrollments = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const res = await apiFetch('/api/user/dashboard', {
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (res.ok) {
        const data = await res.json();
        setEnrollments(Array.isArray(data) ? data : []);
      } else {
        setError('Failed to fetch courses');
      }
    } catch (err) {
      console.error('Error fetching enrollments:', err);
      setError('Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen bg-[var(--page-bg)] text-[var(--page-fg)] antialiased">
      <AdminSidebar />

      <main className="flex-1 p-6 lg:p-10">
        <div className="mx-auto max-w-6xl">
          <header className="mb-8 border-b border-[var(--page-border)] pb-6">
            <p className="editorial-kicker">Admin Learning</p>
            <h1 className="mt-1.5 font-heading text-3xl font-semibold">My Learning</h1>
            <p className="mt-1 text-sm text-[var(--page-subtle)]">Track your enrolled courses and progress</p>
          </header>

          {error && (
            <div className="mb-6 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
              {error}
            </div>
          )}

          {loading ? (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {[1, 2, 3].map(i => <div key={i} className="skeleton h-72 rounded-xl" />)}
            </div>
          ) : enrollments.length === 0 ? (
            <div className="rounded-xl border border-[var(--page-border)] bg-[var(--page-card)] p-12 text-center">
              <span className="material-icons-round text-4xl text-[var(--page-subtle)]">school</span>
              <h2 className="mt-4 font-heading text-2xl font-semibold">No Courses Yet</h2>
              <p className="mt-2 text-sm text-[var(--page-subtle)]">You haven’t enrolled in any courses yet.</p>
              <Link to="/admin/career-paths" className="btn-primary mt-6">
                Manage Career Paths →
              </Link>
            </div>
          ) : (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {enrollments.map((enrollment) => (
                <div key={enrollment._id} className="overflow-hidden rounded-xl border border-[var(--page-border)] bg-[var(--page-card)]">
                  <div className="relative h-44 bg-[var(--page-muted)]">
                    {enrollment.careerPath?.image ? (
                      <img src={enrollment.careerPath.image} alt={enrollment.careerPath.title} className="h-full w-full object-cover" />
                    ) : (
                      <div className="flex h-full items-center justify-center">
                        <span className="material-icons-round text-4xl text-primary/40">code</span>
                      </div>
                    )}
                    <span className="absolute right-3 top-3 rounded-md bg-[#0d1221]/85 px-2.5 py-1 text-xs font-bold text-white">
                      {enrollment.progress || 0}%
                    </span>
                  </div>

                  <div className="p-6">
                    <p className="editorial-kicker">{enrollment.careerPath?.category || 'Course'}</p>
                    <h3 className="mt-1.5 font-heading text-xl font-semibold line-clamp-2">
                      {enrollment.careerPath?.title || 'Untitled Course'}
                    </h3>
                    <p className="mt-2 line-clamp-2 text-sm text-[var(--page-subtle)]">
                      {enrollment.careerPath?.description || 'No description available'}
                    </p>

                    <div className="progress-bar mt-4">
                      <div className="progress-fill" style={{ width: `${enrollment.progress || 0}%` }} />
                    </div>

                    <div className="mt-4 grid grid-cols-2 gap-3 text-center">
                      <div className="rounded-lg border border-[var(--page-border)] bg-[var(--page-muted)] p-2.5">
                        <div className="text-base font-bold">{enrollment.learningHours || 0}</div>
                        <div className="text-[11px] text-[var(--page-subtle)]">Hours</div>
                      </div>
                      <div className="rounded-lg border border-[var(--page-border)] bg-[var(--page-muted)] p-2.5">
                        <div className="text-base font-bold">{enrollment.streak || 0}</div>
                        <div className="text-[11px] text-[var(--page-subtle)]">Day Streak</div>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
