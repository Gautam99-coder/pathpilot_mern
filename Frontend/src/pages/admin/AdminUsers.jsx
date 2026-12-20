import { apiFetch } from '@/api';
import { useState, useEffect, useCallback } from 'react'
import AdminSidebar from '../../components/admin/AdminSidebar'
import { Link } from 'react-router-dom'

export default function AdminUsers() {
  const [users, setUsers] = useState(() => {
    try { const c = sessionStorage.getItem('adminUsers'); return c ? JSON.parse(c) : null } catch { return null }
  });
  const [loading, setLoading] = useState(() => Boolean(localStorage.getItem('token') && !sessionStorage.getItem('adminUsers')));
  const [errorMsg, setErrorMsg] = useState("")
  const [search, setSearch] = useState("")
  const [viewModal, setViewModal] = useState(null)
  const [editModal, setEditModal] = useState(null)
  const [editForm, setEditForm] = useState({})
  const [userEnrollments, setUserEnrollments] = useState({})

  const fetchUserEnrollments = useCallback(async (userList, token) => {
    const enrollmentPromises = userList.map(async (user) => {
      try {
        const res = await apiFetch(`/api/admin/user-enrollments/${user._id}`, {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        if (res.ok) return { userId: user._id, enrollments: await res.json() };
      } catch (err) {
        console.error(`Failed to fetch enrollments for user ${user._id}:`, err);
      }
      return { userId: user._id, enrollments: [] };
    });
    const results = await Promise.all(enrollmentPromises);
    const enrollmentMap = {};
    results.forEach(({ userId, enrollments }) => { enrollmentMap[userId] = enrollments; });
    setUserEnrollments(enrollmentMap);
  }, []);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) return;
    apiFetch('/api/admin/users', { headers: { 'Authorization': `Bearer ${token}` } })
      .then(r => r.ok ? r.json() : r.json().then(e => Promise.reject(e)))
      .then(data => {
        const list = Array.isArray(data) ? data : []
        setUsers(list)
        try {
          const slim = list.map(({ _id, name, email, role, status, isEmailVerified }) => ({ _id, name, email, role, status, isEmailVerified }))
          sessionStorage.setItem('adminUsers', JSON.stringify(slim))
        } catch { sessionStorage.removeItem('adminUsers') }
        fetchUserEnrollments(list, token)
      })
      .catch(err => setErrorMsg(err.message || "Failed to fetch users"))
      .finally(() => setLoading(false))
  }, [fetchUserEnrollments]);

  const handleDelete = async (id) => {
    if (!window.confirm('Delete user?')) return;
    const token = localStorage.getItem('token');
    try {
      const res = await apiFetch(`/api/admin/users/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        const updated = users.filter(u => u._id !== id)
        setUsers(updated)
        try {
          const slim = updated.map(({ _id, name, email, role, status, isEmailVerified }) => ({ _id, name, email, role, status, isEmailVerified }))
          sessionStorage.setItem('adminUsers', JSON.stringify(slim))
        } catch { sessionStorage.removeItem('adminUsers') }
      }
    } catch (err) {
      console.error(err);
    }
  };

  const filteredUsers = (users || []).filter(u =>
    `${u.name} ${u.email} ${u.role}`.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="flex min-h-screen bg-[var(--page-bg)] text-[var(--page-fg)]">
      <AdminSidebar />

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-10 flex h-16 items-center justify-between border-b border-[var(--page-border)] bg-[var(--page-card)]/90 px-6 backdrop-blur-md">
          <nav className="flex items-center text-sm text-[var(--page-subtle)]">
            <span>Admin</span>
            <span className="material-icons-round mx-1 text-base">chevron_right</span>
            <span className="font-semibold text-primary">Manage Users</span>
          </nav>

          <Link to="/admin/add-user" className="btn-primary py-2">
            <span className="material-icons-round text-base">person_add</span>
            Add User
          </Link>
        </header>

        <main className="flex-1 space-y-6 p-6 lg:p-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <h1 className="font-heading text-3xl font-semibold">Manage Users</h1>
              <p className="mt-1 text-sm text-[var(--page-subtle)]">{filteredUsers.length} account(s)</p>
            </div>
            <label className="flex w-full items-center gap-3 rounded-lg border border-[var(--page-border)] bg-[var(--page-card)] px-4 sm:max-w-xs">
              <span className="material-icons-round text-lg text-[var(--page-subtle)]">search</span>
              <input
                type="text"
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder="Search name, email, role..."
                className="min-w-0 flex-1 bg-transparent py-2.5 text-sm outline-none"
              />
            </label>
          </div>

          <div className="overflow-hidden rounded-xl border border-[var(--page-border)] bg-[var(--page-card)]">
            {loading ? (
              <div className="p-16 text-center">
                <div className="mx-auto mb-4 h-10 w-10 animate-spin rounded-full border-4 border-primary border-t-transparent" />
                <p className="text-xs font-bold uppercase tracking-widest text-[var(--page-subtle)]">Fetching users...</p>
              </div>
            ) : errorMsg ? (
              <div className="p-16 text-center text-rose-600">
                <span className="material-icons-round mb-3 text-4xl">error_outline</span>
                <h2 className="font-heading text-xl font-semibold">API Error</h2>
                <p className="mt-1 text-sm">{errorMsg}</p>
                <button type="button" onClick={() => window.location.reload()} className="btn-primary mt-5">Retry</button>
              </div>
            ) : !filteredUsers.length ? (
              <div className="p-16 text-center">
                <span className="material-icons-round text-4xl text-[var(--page-subtle)]">people</span>
                <h2 className="mt-3 font-heading text-xl font-semibold">No users found</h2>
                <p className="mt-1 text-sm text-[var(--page-subtle)]">Try clearing your search or adding a new user.</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-[var(--page-border)] bg-[var(--page-muted)] text-xs font-bold uppercase tracking-wider text-[var(--page-subtle)]">
                    <tr>
                      <th className="px-6 py-4">User</th>
                      <th className="px-6 py-4">Email</th>
                      <th className="px-6 py-4">Courses</th>
                      <th className="px-6 py-4">Status</th>
                      <th className="px-6 py-4 text-center">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--page-border)]">
                    {filteredUsers.map((u) => {
                      const enrollments = userEnrollments[u._id] || [];
                      return (
                        <tr key={u._id} className="transition hover:bg-[var(--page-muted)]/60">
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-3">
                              <div className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-[var(--page-border)] bg-sage text-xs font-bold text-primary">
                                {u.avatar ? (
                                  <img src={u.avatar} className="h-full w-full object-cover" alt={u.name} />
                                ) : (
                                  u.email?.slice(0, 2).toUpperCase() || '??'
                                )}
                              </div>
                              <div>
                                <p className="font-semibold">{u.name}</p>
                                <p className="font-mono text-[10px] uppercase text-primary">{u._id?.substring(0, 6)} · {u.role}</p>
                              </div>
                            </div>
                          </td>
                          <td className="px-6 py-4 text-[var(--page-subtle)]">{u.email}</td>
                          <td className="px-6 py-4">
                            <div className="space-y-1">
                              {enrollments.length === 0 ? (
                                <span className="text-xs text-[var(--page-subtle)]">No courses enrolled</span>
                              ) : (
                                enrollments.slice(0, 2).map((enrollment, idx) => (
                                  <div key={idx} className="flex items-center gap-2">
                                    <span className="rounded-md bg-sage px-2 py-0.5 text-xs font-medium text-primary">
                                      {enrollment.careerPath?.title || 'Unknown Course'}
                                    </span>
                                    <span className="text-xs text-[var(--page-subtle)]">{enrollment.progress || 0}%</span>
                                  </div>
                                ))
                              )}
                              {enrollments.length > 2 && (
                                <span className="text-xs text-[var(--page-subtle)]">+{enrollments.length - 2} more</span>
                              )}
                            </div>
                          </td>
                          <td className="px-6 py-4">
                            <div className="flex flex-wrap gap-1.5">
                              <span className={`rounded-md px-2 py-0.5 text-[10px] font-bold uppercase ${
                                u.isEmailVerified ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-600'
                              }`}>
                                {u.isEmailVerified ? 'Verified' : 'Unverified'}
                              </span>
                              <span className={`rounded-md px-2 py-0.5 text-[10px] font-bold uppercase ${
                                (u.status || 'active') === 'active' ? 'bg-sage text-primary' : 'bg-rose-50 text-rose-700'
                              }`}>
                                {(u.status || 'active') === 'active' ? 'Active' : 'Banned'}
                              </span>
                            </div>
                          </td>
                          <td className="px-6 py-4">
                            <div className="flex justify-center gap-2">
                              <button type="button" onClick={() => setViewModal({ ...u, enrollments })} className="flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--page-border)] text-primary hover:bg-sage" title="View details">
                                <span className="material-icons-round text-base">visibility</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => { setEditModal(u); setEditForm(u); }}
                                className="flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--page-border)] text-primary hover:bg-sage"
                                title="Edit user"
                              >
                                <span className="material-icons-round text-base">edit</span>
                              </button>
                              <button type="button" onClick={() => handleDelete(u._id)} className="flex h-8 w-8 items-center justify-center rounded-lg border border-rose-200 text-rose-600 hover:bg-rose-50" title="Delete user">
                                <span className="material-icons-round text-base">delete</span>
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </main>
      </div>

      {/* VIEW MODAL */}
      {viewModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm" onClick={() => setViewModal(null)}>
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-[var(--page-border)] bg-[var(--page-card)] shadow-2xl" onClick={e => e.stopPropagation()}>
            <div className="bg-[#0d1221] p-6 text-white">
              <h2 className="font-heading text-2xl font-semibold">User Profile Detail</h2>
              <p className="mt-1 text-xs text-white/70">Account record for {viewModal.name}</p>
            </div>

            <div className="space-y-6 p-6 sm:p-8">
              <div className="grid grid-cols-2 gap-5">
                {[
                  ['Full Name', viewModal.name],
                  ['User ID', viewModal._id],
                  ['Email', viewModal.email],
                  ['Role', viewModal.role],
                  ['Email Status', viewModal.isEmailVerified ? 'Verified' : 'Unverified'],
                  ['Account Status', (viewModal.status || 'active') === 'active' ? 'Active' : 'Banned']
                ].map(([label, val], i) => (
                  <div key={i} className={label === 'Email' ? 'col-span-2' : ''}>
                    <span className="block text-[10px] font-bold uppercase tracking-widest text-[var(--page-subtle)]">{label}</span>
                    <span className="mt-1 block text-sm font-semibold">{val}</span>
                  </div>
                ))}
              </div>

              <div className="border-t border-[var(--page-border)] pt-6">
                <h3 className="mb-4 font-heading text-lg font-semibold">Enrolled Courses</h3>
                {viewModal.enrollments && viewModal.enrollments.length > 0 ? (
                  <div className="space-y-4">
                    {viewModal.enrollments.map((enrollment, idx) => (
                      <div key={idx} className="rounded-xl border border-[var(--page-border)] bg-[var(--page-muted)] p-4">
                        <div className="mb-2 flex items-start justify-between">
                          <h4 className="font-semibold">{enrollment.careerPath?.title || 'Unknown Course'}</h4>
                          <span className="rounded-md bg-sage px-2 py-0.5 text-xs font-bold text-primary">
                            {enrollment.progress || 0}% Complete
                          </span>
                        </div>
                        <div className="mt-3 grid grid-cols-3 gap-3 text-center">
                          <div className="rounded-lg bg-[var(--page-card)] p-2.5">
                            <div className="text-base font-bold">{enrollment.learningHours || 0}</div>
                            <div className="text-[11px] text-[var(--page-subtle)]">Hours</div>
                          </div>
                          <div className="rounded-lg bg-[var(--page-card)] p-2.5">
                            <div className="text-base font-bold">{enrollment.streak || 0}</div>
                            <div className="text-[11px] text-[var(--page-subtle)]">Day Streak</div>
                          </div>
                          <div className="rounded-lg bg-[var(--page-card)] p-2.5">
                            <div className="text-base font-bold">
                              {enrollment.quizScores?.length > 0
                                ? `${Math.round(enrollment.quizScores.reduce((sum, quiz) => sum + quiz.score, 0) / enrollment.quizScores.length)}%`
                                : 'N/A'}
                            </div>
                            <div className="text-[11px] text-[var(--page-subtle)]">Quiz Avg</div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="py-6 text-center text-sm text-[var(--page-subtle)]">No courses enrolled yet</p>
                )}
              </div>
            </div>

            <div className="flex justify-end border-t border-[var(--page-border)] bg-[var(--page-muted)] px-6 py-4">
              <button type="button" onClick={() => setViewModal(null)} className="btn-secondary py-2">Close</button>
            </div>
          </div>
        </div>
      )}

      {/* EDIT MODAL */}
      {editModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" onClick={() => setEditModal(null)}>
          <div className="w-full max-w-lg rounded-2xl border border-[var(--page-border)] bg-[var(--page-card)] p-6 shadow-xl sm:p-8" onClick={e => e.stopPropagation()}>
            <h2 className="mb-6 font-heading text-2xl font-semibold">Edit User Account</h2>
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                const token = localStorage.getItem('token');
                try {
                  const res = await apiFetch(`/api/admin/users/${editModal._id}`, {
                    method: 'PUT',
                    headers: {
                      'Content-Type': 'application/json',
                      'Authorization': `Bearer ${token}`
                    },
                    body: JSON.stringify({ name: editForm.name, email: editForm.email, role: editForm.role, status: editForm.status })
                  });
                  if (res.ok) {
                    const updatedUser = await res.json();
                    const updated = users.map(u => u._id === editModal._id ? updatedUser : u)
                    setUsers(updated);
                    try {
                      const slim = updated.map(({ _id, name, email, role, status, isEmailVerified }) => ({ _id, name, email, role, status, isEmailVerified }))
                      sessionStorage.setItem('adminUsers', JSON.stringify(slim))
                    } catch { sessionStorage.removeItem('adminUsers') }
                    setEditModal(null);
                  }
                } catch (err) {
                  console.error(err);
                }
              }}
              className="space-y-5"
            >
              <div>
                <label className="mb-2 block text-xs font-bold uppercase tracking-wider text-[var(--page-subtle)]">Full Name</label>
                <input type="text" value={editForm.name || ''} onChange={e => setEditForm({ ...editForm, name: e.target.value })} className="input-modern" />
              </div>
              <div>
                <label className="mb-2 block text-xs font-bold uppercase tracking-wider text-[var(--page-subtle)]">Email</label>
                <input type="email" value={editForm.email || ''} onChange={e => setEditForm({ ...editForm, email: e.target.value })} className="input-modern" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="mb-2 block text-xs font-bold uppercase tracking-wider text-[var(--page-subtle)]">Role</label>
                  <select value={editForm.role || ''} onChange={e => setEditForm({ ...editForm, role: e.target.value })} className="input-modern">
                    <option value="user">User</option>
                    <option value="admin">Admin</option>
                  </select>
                </div>
                <div>
                  <label className="mb-2 block text-xs font-bold uppercase tracking-wider text-[var(--page-subtle)]">Account Status</label>
                  <select value={editForm.status || 'active'} onChange={e => setEditForm({ ...editForm, status: e.target.value })} className="input-modern">
                    <option value="active">Active</option>
                    <option value="banned">Banned</option>
                  </select>
                </div>
              </div>
              <div className="flex justify-end gap-3 pt-4">
                <button type="button" onClick={() => setEditModal(null)} className="btn-secondary">Cancel</button>
                <button type="submit" className="btn-primary">Save Changes</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
