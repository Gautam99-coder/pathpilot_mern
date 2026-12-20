import { apiFetch } from '@/api';
import { useParams, Link } from "react-router-dom";
import { useState, useEffect } from "react";
import AdminSidebar from "../../components/admin/AdminSidebar";

export default function AdminUserGroups() {
  const { id } = useParams();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(() => Boolean(localStorage.getItem('token') && id));

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token || !id) return;

    apiFetch(`/api/admin/users`, {
      headers: { 'Authorization': `Bearer ${token}` }
    })
      .then(r => r.json())
      .then(users => {
        const found = users.find(u => u._id === id);
        setUser(found || null);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [id]);

  return (
    <div className="flex min-h-screen bg-[var(--page-bg)] text-[var(--page-fg)]">
      <AdminSidebar />
      <main className="flex-1 p-6 lg:p-10">
        <Link to="/admin/users" className="mb-6 inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--page-subtle)] hover:text-primary">
          ← Back to Users
        </Link>
        {loading ? (
          <p className="text-sm text-[var(--page-subtle)]">Loading...</p>
        ) : !user ? (
          <p className="text-sm text-[var(--page-subtle)]">User not found.</p>
        ) : (
          <div className="max-w-xl">
            <h1 className="font-heading text-3xl font-semibold">{user.name}</h1>
            <p className="mt-1 text-sm text-[var(--page-subtle)]">{user.email}</p>
            <div className="mt-6 rounded-xl border border-[var(--page-border)] bg-[var(--page-card)] p-6">
              <div className="flex items-center gap-4">
                <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-sage font-heading text-xl font-bold text-primary">
                  {user.name?.[0]?.toUpperCase()}
                </div>
                <div>
                  <h2 className="font-semibold">{user.name}</h2>
                  <p className="text-sm text-[var(--page-subtle)]">{user.email}</p>
                  <span className="mt-1.5 inline-block rounded-md bg-sage px-2.5 py-0.5 text-xs font-bold uppercase text-primary">
                    {user.role}
                  </span>
                </div>
              </div>
              <p className="mt-5 border-t border-[var(--page-border)] pt-4 text-xs text-[var(--page-subtle)]">
                Member since {new Date(user.createdAt).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
              </p>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
