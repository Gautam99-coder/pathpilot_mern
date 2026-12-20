import { apiFetch } from '@/api';
import { useState, useRef, useEffect } from 'react'
import AdminSidebar from '../../components/admin/AdminSidebar'

export default function AdminSettings() {
  const [form, setForm] = useState(() => {
    try {
      const c = JSON.parse(sessionStorage.getItem('profile'))
      if (c) return { fullName: c.name || '', email: c.email || '', phone: c.phone || '', location: c.location || '', bio: c.bio || '', website: c.website || '' }
    } catch { /* Use persisted account details */ }
    return { fullName: localStorage.getItem('userName') || '', email: localStorage.getItem('userEmail') || '', phone: '', location: '', bio: '', website: '' }
  })
  const [saved, setSaved] = useState(false)
  const [error, setError] = useState('')
  const [isUploading, setIsUploading] = useState(false)
  const [image, setImage] = useState(null)
  const fileInputRef = useRef(null)

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) return;
    apiFetch('/api/auth/profile', { headers: { 'Authorization': `Bearer ${token}` } })
      .then(r => r.json())
      .then(data => {
        setForm({ fullName: data.name || '', email: data.email || '', phone: data.phone || '', location: data.location || '', bio: data.bio || '', website: data.website || '' })
        if (data.avatar) setImage(data.avatar)
        sessionStorage.setItem('profile', JSON.stringify(data))
      })
      .catch(() => {})
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault()
    const token = localStorage.getItem('token');

    try {
      setIsUploading(true);
      setError('');
      const res = await apiFetch('/api/auth/profile', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          name: form.fullName,
          bio: form.bio,
          location: form.location,
          phone: form.phone,
          website: form.website,
          avatar: image
        })
      });
      const data = await res.json();
      if (res.ok) {
        localStorage.setItem("token", data.token);
        localStorage.setItem("userName", form.fullName);
        localStorage.setItem("userEmail", form.email);
        sessionStorage.setItem('profile', JSON.stringify({ ...data, name: form.fullName, email: form.email }))
        setSaved(true);
        setTimeout(() => setSaved(false), 3000);
      } else {
        setError(data.message || 'Update failed');
      }
    } catch (err) {
      console.error(err);
      setError('An error occurred. Please try again.');
    } finally {
      setIsUploading(false);
    }
  }

  const handleImageChange = (e) => {
    const file = e.target.files[0]
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => setImage(reader.result);
      reader.readAsDataURL(file);
    }
  }

  return (
    <div className="flex min-h-screen bg-[var(--page-bg)] text-[var(--page-fg)] antialiased">
      <AdminSidebar />

      <main className="flex-1 p-6 lg:p-10">
        <div className="mx-auto max-w-3xl">
          <header className="border-b border-[var(--page-border)] pb-6">
            <p className="editorial-kicker">Admin Account</p>
            <h1 className="mt-1.5 font-heading text-3xl font-semibold">Account Settings</h1>
            <p className="mt-1 text-sm text-[var(--page-subtle)]">Manage your administrator profile and preferences.</p>
          </header>

          <form onSubmit={handleSubmit} className="mt-8 space-y-6">
            <section className="rounded-xl border border-[var(--page-border)] bg-[var(--page-card)] p-6 sm:p-8">
              <h2 className="border-b border-[var(--page-border)] pb-4 font-heading text-xl font-semibold">
                Profile Information
              </h2>

              <div className="mt-6 space-y-6">
                <div className="flex items-center gap-5">
                  <div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-[var(--page-border)] bg-sage text-xl font-bold text-primary">
                    {image ? (
                      <img src={image} alt="profile" className="h-full w-full object-cover" />
                    ) : (
                      form.fullName.split(' ').map(n => n[0]).join('').toUpperCase() || 'AD'
                    )}
                  </div>
                  <div>
                    <p className="font-semibold">{form.fullName}</p>
                    <button type="button" onClick={() => fileInputRef.current.click()} className="mt-1 text-xs font-semibold text-primary hover:underline">
                      Change Photo
                    </button>
                    <input type="file" accept="image/*" ref={fileInputRef} onChange={handleImageChange} className="hidden" />
                  </div>
                </div>

                <div className="grid gap-5 md:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-[var(--page-subtle)]">Full Name</label>
                    <input type="text" value={form.fullName} onChange={e => setForm({ ...form, fullName: e.target.value })} className="input-modern" />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-[var(--page-subtle)]">Email Address</label>
                    <input type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} className="input-modern" />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-[var(--page-subtle)]">Phone Number</label>
                    <input type="tel" value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} className="input-modern" />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-[var(--page-subtle)]">Location</label>
                    <input type="text" value={form.location} onChange={e => setForm({ ...form, location: e.target.value })} className="input-modern" />
                  </div>
                  <div className="md:col-span-2">
                    <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-[var(--page-subtle)]">Website</label>
                    <input type="url" value={form.website} onChange={e => setForm({ ...form, website: e.target.value })} className="input-modern" placeholder="https://..." />
                  </div>
                  <div className="md:col-span-2">
                    <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-[var(--page-subtle)]">Bio</label>
                    <textarea rows="3" value={form.bio} onChange={e => setForm({ ...form, bio: e.target.value })} className="input-modern resize-none" />
                  </div>
                </div>
              </div>
            </section>

            <section className="rounded-xl border border-[var(--page-border)] bg-[var(--page-card)] p-6 sm:p-8">
              <h2 className="font-heading text-xl font-semibold">Password &amp; Security</h2>
              <p className="mt-2 text-sm text-[var(--page-subtle)]">Password changes are handled via email OTP verification.</p>
              <button
                type="button"
                onClick={() => window.location.href = '/forgot-password'}
                className="btn-secondary mt-4 text-rose-600 border-rose-200"
              >
                Reset Password via OTP
              </button>
            </section>

            <div className="flex flex-wrap items-center gap-4">
              <button type="submit" disabled={isUploading} className="btn-primary px-8 py-3.5">
                {isUploading ? 'Saving...' : 'Save Changes'}
              </button>
              {saved && <span className="text-sm font-semibold text-emerald-600">Profile updated successfully!</span>}
              {error && <span className="text-sm font-semibold text-rose-600">{error}</span>}
            </div>
          </form>
        </div>
      </main>
    </div>
  )
}
