import { apiFetch } from '@/api';
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import AdminSidebar from "../../components/admin/AdminSidebar";

export default function AdminAddUser() {
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    role: "user",
    status: "active",
    phone: "",
    location: "",
    bio: "",
    website: ""
  });
  const [errors, setErrors] = useState({});
  const [showToast, setShowToast] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  const validateForm = () => {
    let newErrors = {};

    if (!form.name.trim()) newErrors.name = "Full name is required";
    if (!form.email.trim()) {
      newErrors.email = "Email is required";
    } else if (!/\S+@\S+\.\S+/.test(form.email)) {
      newErrors.email = "Invalid email format";
    }
    if (!form.password.trim()) {
      newErrors.password = "Password is required";
    } else if (form.password.length < 6) {
      newErrors.password = "Password must be at least 6 characters";
    }

    if (form.phone && !/^\+?\d{10,13}$/.test(form.phone.replace(/\s/g, ''))) {
      newErrors.phone = "Invalid phone number";
    }
    if (form.website && !/^https?:\/\/.+/.test(form.website)) {
      newErrors.website = "Website must be a valid URL (include http:// or https://)";
    }
    if (form.bio && form.bio.length > 150) {
      newErrors.bio = "Bio must be under 150 characters";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    const token = localStorage.getItem('token');
    setIsLoading(true);

    try {
      const res = await apiFetch('/api/admin/users', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(form)
      });

      if (res.ok) {
        setShowToast(true);
        setTimeout(() => {
          setShowToast(false);
          navigate("/admin/users");
        }, 1500);
      } else {
        const data = await res.json();
        setErrors({ email: data.message });
      }
    } catch (err) {
      console.error(err);
      setErrors({ general: 'Network error. Please try again.' });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen bg-[var(--page-bg)] text-[var(--page-fg)]">
      <AdminSidebar />

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-10 flex h-16 items-center border-b border-[var(--page-border)] bg-[var(--page-card)]/90 px-6 backdrop-blur-md">
          <nav className="flex items-center text-sm text-[var(--page-subtle)]">
            <Link to="/admin/users" className="hover:text-primary">Users</Link>
            <span className="material-icons-round mx-1 text-base">chevron_right</span>
            <span className="font-semibold text-primary">Add New User</span>
          </nav>
        </header>

        <main className="flex-1 p-6 lg:p-10">
          <div className="mx-auto max-w-2xl rounded-xl border border-[var(--page-border)] bg-[var(--page-card)] p-6 sm:p-8">
            <div className="mb-6 border-b border-[var(--page-border)] pb-4">
              <p className="editorial-kicker">User Management</p>
              <h1 className="mt-1 font-heading text-2xl font-semibold">Create User Account</h1>
              <p className="mt-1 text-xs text-[var(--page-subtle)]">Register a new student or administrator account.</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="space-y-4">
                <div>
                  <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-[var(--page-subtle)]">Full Name *</label>
                  <input
                    placeholder="Enter full name"
                    value={form.name}
                    onChange={(e) => { setForm({ ...form, name: e.target.value }); if (errors.name) setErrors({ ...errors, name: "" }); }}
                    className="input-modern"
                  />
                  {errors.name && <span className="mt-1 block text-xs text-rose-600">{errors.name}</span>}
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-[var(--page-subtle)]">Email Address *</label>
                  <input
                    type="email"
                    placeholder="example@domain.com"
                    value={form.email}
                    onChange={(e) => { setForm({ ...form, email: e.target.value }); if (errors.email) setErrors({ ...errors, email: "" }); }}
                    className="input-modern"
                  />
                  {errors.email && <span className="mt-1 block text-xs text-rose-600">{errors.email}</span>}
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-[var(--page-subtle)]">Password *</label>
                  <input
                    type="password"
                    placeholder="Minimum 6 characters"
                    value={form.password}
                    onChange={(e) => { setForm({ ...form, password: e.target.value }); if (errors.password) setErrors({ ...errors, password: "" }); }}
                    className="input-modern"
                  />
                  {errors.password && <span className="mt-1 block text-xs text-rose-600">{errors.password}</span>}
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-[var(--page-subtle)]">Role</label>
                    <select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })} className="input-modern">
                      <option value="user">User</option>
                      <option value="admin">Admin</option>
                    </select>
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-[var(--page-subtle)]">Status</label>
                    <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })} className="input-modern">
                      <option value="active">Active</option>
                      <option value="banned">Banned</option>
                    </select>
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-[var(--page-subtle)]">Phone</label>
                    <input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="input-modern" placeholder="Optional" />
                    {errors.phone && <span className="mt-1 block text-xs text-rose-600">{errors.phone}</span>}
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-[var(--page-subtle)]">Location</label>
                    <input value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} className="input-modern" placeholder="Optional" />
                  </div>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-[var(--page-subtle)]">Website</label>
                  <input value={form.website} onChange={(e) => setForm({ ...form, website: e.target.value })} className="input-modern" placeholder="https://..." />
                  {errors.website && <span className="mt-1 block text-xs text-rose-600">{errors.website}</span>}
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-[var(--page-subtle)]">Bio</label>
                  <textarea rows="3" value={form.bio} onChange={(e) => setForm({ ...form, bio: e.target.value })} className="input-modern resize-none" placeholder="Short bio (max 150 chars)" />
                  {errors.bio && <span className="mt-1 block text-xs text-rose-600">{errors.bio}</span>}
                </div>
              </div>

              {errors.general && <p className="text-sm text-rose-600">{errors.general}</p>}

              <div className="flex gap-3 pt-2">
                <button type="submit" disabled={isLoading} className="btn-primary flex-1 py-3">
                  {isLoading ? 'Creating...' : 'Create User'}
                </button>
                <Link to="/admin/users" className="btn-secondary px-6 py-3">Cancel</Link>
              </div>
            </form>
          </div>
        </main>
      </div>

      {showToast && (
        <div className="fixed bottom-8 left-1/2 flex -translate-x-1/2 items-center gap-2 rounded-lg bg-[#0d1221] px-5 py-3 text-sm font-semibold text-white shadow-lg">
          <span className="material-icons-round text-emerald-400">check_circle</span>
          User created successfully
        </div>
      )}
    </div>
  );
}
