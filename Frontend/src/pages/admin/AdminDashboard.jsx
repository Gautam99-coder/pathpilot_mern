import { apiFetch } from '@/api';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import AdminSidebar from '../../components/admin/AdminSidebar';

const formatInr = value =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 2
  }).format(value || 0);

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      const token = localStorage.getItem('token');
      try {
        const res = await apiFetch('/api/admin/stats', {
          headers: { Authorization: `Bearer ${token}` }
        });
        const data = await res.json();
        setStats(data);
      } catch (err) {
        console.error(err);
      }
      setLoading(false);
    };
    fetchStats();
  }, []);

  const statCards = stats
    ? [
        { icon: 'groups', label: 'Total Users', value: stats.totalUsers },
        { icon: 'alt_route', label: 'Career Paths', value: stats.totalPaths },
        { icon: 'school', label: 'Enrollments', value: stats.totalEnrollments },
        { icon: 'payments', label: `Donations (${stats.totalDonations || 0})`, value: formatInr(stats.totalDonationAmount || 0) }
      ]
    : [];

  return (
    <div className="flex min-h-screen bg-[var(--page-bg)] text-[var(--page-fg)]">
      <AdminSidebar />

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-10 flex h-16 items-center justify-between border-b border-[var(--page-border)] bg-[var(--page-card)]/90 px-6 backdrop-blur-md">
          <nav className="flex items-center text-sm font-medium text-[var(--page-subtle)]">
            <span>Admin</span>
            <span className="material-icons-round mx-1 text-base">chevron_right</span>
            <span className="font-semibold text-primary">Dashboard</span>
          </nav>

          <div className="flex items-center gap-3">
            <Link to="/admin/create-path" className="btn-primary hidden py-2 sm:inline-flex">
              <span className="material-icons-round text-base">add</span>
              Create Path
            </Link>
            <Link to="/admin/notifications" className="relative flex h-10 w-10 items-center justify-center rounded-lg border border-[var(--page-border)] text-[var(--page-subtle)] hover:border-primary hover:text-primary" aria-label="Notifications">
              <span className="material-icons-round text-xl">notifications</span>
              {!!((stats?.unreadContacts || 0) + (stats?.unreadAdminNotifications || 0)) && (
                <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-clay px-1 text-[10px] font-bold text-white">
                  {(stats?.unreadContacts || 0) + (stats?.unreadAdminNotifications || 0)}
                </span>
              )}
            </Link>
          </div>
        </header>

        <main className="flex-1 space-y-8 p-6 lg:p-8">
          <div className="flex flex-col justify-between gap-4 border-b border-[var(--page-border)] pb-6 sm:flex-row sm:items-end">
            <div>
              <p className="editorial-kicker">Content &amp; Platform Overview</p>
              <h1 className="mt-1.5 font-heading text-3xl font-semibold">Admin Dashboard</h1>
              <p className="mt-1 text-sm text-[var(--page-subtle)]">
                Monitor enrollments, user registrations, course suggestions, and verified Razorpay donations.
              </p>
            </div>
            <div className="flex flex-wrap gap-2.5">
              <Link to="/admin/notifications" className="btn-secondary py-2">View Inbox</Link>
              <Link to="/admin/career-paths" className="btn-secondary py-2">Manage Courses</Link>
            </div>
          </div>

          {!loading && (
            <div className="grid gap-4 md:grid-cols-2">
              <Link to="/admin/notifications" className="flex items-center justify-between rounded-xl border border-[var(--page-border)] bg-[var(--page-card)] p-5 transition hover:border-primary">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[var(--page-subtle)]">Unread Contact &amp; Course Suggestions</p>
                  <p className="mt-2 font-heading text-3xl font-semibold text-primary">{stats?.unreadContacts || 0}</p>
                </div>
                <span className="material-icons-round text-2xl text-[var(--page-subtle)]">mail</span>
              </Link>
              <Link to="/admin/notifications" className="flex items-center justify-between rounded-xl border border-[var(--page-border)] bg-[var(--page-card)] p-5 transition hover:border-primary">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[var(--page-subtle)]">Unread Admin Notifications</p>
                  <p className="mt-2 font-heading text-3xl font-semibold text-clay">{stats?.unreadAdminNotifications || 0}</p>
                </div>
                <span className="material-icons-round text-2xl text-[var(--page-subtle)]">notifications_active</span>
              </Link>
            </div>
          )}

          {loading ? (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
              {[1, 2, 3, 4].map(i => (
                <div key={i} className="skeleton h-32 rounded-xl" />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 divide-y divide-[var(--page-border)] rounded-xl border border-[var(--page-border)] bg-[var(--page-card)] md:grid-cols-2 md:divide-x xl:grid-cols-4 xl:divide-y-0">
              {statCards.map((s, i) => (
                <div key={i} className="p-6">
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[var(--page-subtle)]">{s.label}</p>
                    <span className="material-icons-round text-xl text-primary">{s.icon}</span>
                  </div>
                  <h2 className="mt-3 break-words font-heading text-3xl font-semibold">{s.value}</h2>
                </div>
              ))}
            </div>
          )}

          <div className="grid gap-6 xl:grid-cols-2">
            <section className="rounded-xl border border-[var(--page-border)] bg-[var(--page-card)] p-6">
              <div className="mb-5 flex items-center justify-between border-b border-[var(--page-border)] pb-3">
                <h2 className="font-heading text-xl font-semibold">Recent Registrations</h2>
                <Link to="/admin/users" className="text-xs font-semibold text-primary hover:underline">All users →</Link>
              </div>
              {loading ? (
                <p className="text-sm text-[var(--page-subtle)]">Loading...</p>
              ) : stats?.recentActivity?.length > 0 ? (
                <ul className="divide-y divide-[var(--page-border)] text-sm">
                  {stats.recentActivity.map((a, i) => (
                    <li key={i} className="flex items-center justify-between gap-3 py-3">
                      <span className="flex items-center gap-2.5 text-[var(--page-fg)]">
                        <span className="material-icons-round text-base text-primary">person_add</span>
                        {a.text}
                      </span>
                      <span className="shrink-0 text-xs text-[var(--page-subtle)]">{a.time}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <div className="py-10 text-center">
                  <span className="material-icons-round text-4xl text-[var(--page-subtle)]">people</span>
                  <p className="mt-3 text-sm text-[var(--page-subtle)]">No users have registered yet.</p>
                </div>
              )}
            </section>

            <section className="rounded-xl border border-[var(--page-border)] bg-[var(--page-card)] p-6">
              <div className="mb-5 flex items-center justify-between border-b border-[var(--page-border)] pb-3">
                <h2 className="font-heading text-xl font-semibold">Recent Donations</h2>
                <span className="text-xs font-semibold text-[var(--page-subtle)]">Razorpay Verified</span>
              </div>
              {loading ? (
                <p className="text-sm text-[var(--page-subtle)]">Loading...</p>
              ) : stats?.recentDonations?.length > 0 ? (
                <ul className="divide-y divide-[var(--page-border)] text-sm">
                  {stats.recentDonations.map((donation, i) => (
                    <li key={`${donation.email}-${i}`} className="flex items-start justify-between gap-4 py-3">
                      <div>
                        <p className="font-semibold">{donation.donor}</p>
                        <p className="text-xs text-[var(--page-subtle)]">{donation.careerPath}</p>
                        {donation.email && <p className="text-xs text-[var(--page-subtle)]">{donation.email}</p>}
                      </div>
                      <div className="shrink-0 text-right">
                        <p className="font-bold text-emerald-600">{formatInr(donation.amount)}</p>
                        <p className="text-xs text-[var(--page-subtle)]">{donation.time}</p>
                      </div>
                    </li>
                  ))}
                </ul>
              ) : (
                <div className="py-10 text-center">
                  <span className="material-icons-round text-4xl text-[var(--page-subtle)]">payments</span>
                  <p className="mt-3 text-sm text-[var(--page-subtle)]">No successful donations yet.</p>
                </div>
              )}
            </section>
          </div>
        </main>
      </div>
    </div>
  );
}
