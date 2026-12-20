import { apiFetch } from '@/api';
import { useState, useRef, useEffect } from 'react'
import UserNavbar from '../../components/user/UserNavbar'
import UserFooter from '../../components/user/UserFooter'

export default function UserSettings() {
  const [form, setForm] = useState(() => {
    try {
      const c = JSON.parse(sessionStorage.getItem('profile'))
      if (c) return { fullName: c.name || '', email: c.email || '', phone: c.phone || '', location: c.location || '', bio: c.bio || '' }
    } catch { /* Use persisted account details */ }
    return { fullName: localStorage.getItem('userName') || '', email: localStorage.getItem('userEmail') || '', phone: '', location: '', bio: '' }
  })
  const [saved, setSaved] = useState(false)
  const [error, setError] = useState('')
  const [errors, setErrors] = useState({})
  const [isUploading, setIsUploading] = useState(false)
  const [image, setImage] = useState(null)
  const fileInputRef = useRef(null)
  const emailPattern = /^[^ ]+@[^ ]+\.[a-z]{2,}$/i

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) return;
    apiFetch('/api/auth/profile', { headers: { 'Authorization': `Bearer ${token}` } })
      .then(r => r.json())
      .then(data => {
        setForm({ fullName: data.name || '', email: data.email || '', phone: data.phone || '', location: data.location || '', bio: data.bio || '' })
        if (data.avatar) setImage(data.avatar)
        sessionStorage.setItem('profile', JSON.stringify(data))
      })
      .catch(() => {})
  }, []);

  const validateForm = () => {
    const nextErrors = {}
    const trimmedName = form.fullName.trim()
    const trimmedEmail = form.email.trim()

    if (!trimmedName) nextErrors.fullName = 'Full name is required'
    if (!trimmedEmail) nextErrors.email = 'Email is required'
    else if (!emailPattern.test(trimmedEmail)) nextErrors.email = 'Enter a valid email address'

    setErrors(nextErrors)
    return Object.keys(nextErrors).length === 0
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const token = localStorage.getItem('token');

    if (!validateForm()) {
      setSaved(false)
      return
    }

    const trimmedName = form.fullName.trim()
    const trimmedEmail = form.email.trim()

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
          name: trimmedName,
          email: trimmedEmail,
          bio: form.bio,
          location: form.location,
          phone: form.phone,
          avatar: image
        })
      });
      const data = await res.json();
      if (res.ok) {
        localStorage.setItem("token", data.token);
        localStorage.setItem("userName", trimmedName);
        localStorage.setItem("userEmail", trimmedEmail);
        sessionStorage.setItem('profile', JSON.stringify({ ...data, name: trimmedName, email: trimmedEmail }))
        setForm(prev => ({ ...prev, fullName: trimmedName, email: trimmedEmail }))
        setErrors({})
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
    <div className="flex min-h-screen flex-col bg-[var(--page-bg)] text-[var(--page-fg)] antialiased">
      <UserNavbar />

      <main className="mx-auto w-full max-w-4xl flex-grow px-6 py-10 md:px-10">
        <header className="border-b border-[var(--page-border)] pb-6">
          <p className="editorial-kicker">Account Preferences</p>
          <h1 className="mt-2 font-heading text-3xl font-semibold sm:text-4xl">Account Settings</h1>
          <p className="mt-1.5 text-sm text-[var(--page-subtle)]">Manage your profile information and account security.</p>
        </header>

        <form onSubmit={handleSubmit} className="mt-8 space-y-8">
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
                    form.fullName.split(' ').map(n => n[0]).join('').toUpperCase() || 'PP'
                  )}
                </div>
                <div>
                  <p className="font-semibold">{form.fullName || 'Learner'}</p>
                  <button
                    type="button"
                    onClick={() => fileInputRef.current.click()}
                    className="mt-1 text-xs font-semibold text-primary hover:underline"
                  >
                    Change Photo
                  </button>
                  <input type="file" accept="image/*" ref={fileInputRef} onChange={handleImageChange} className="hidden" />
                </div>
              </div>

              <div className="grid gap-6 md:grid-cols-2">
                <div>
                  <label className="mb-2 block text-xs font-bold uppercase tracking-[0.14em] text-[var(--page-subtle)]">
                    Full Name
                  </label>
                  <input
                    type="text"
                    value={form.fullName}
                    onChange={(e) => {
                      setForm({ ...form, fullName: e.target.value })
                      setErrors(prev => ({ ...prev, fullName: '' }))
                    }}
                    className="input-modern"
                  />
                  {errors.fullName && <span className="mt-1.5 block text-xs font-medium text-rose-600">{errors.fullName}</span>}
                </div>

                <div>
                  <label className="mb-2 block text-xs font-bold uppercase tracking-[0.14em] text-[var(--page-subtle)]">
                    Email Address
                  </label>
                  <input
                    type="email"
                    value={form.email}
                    onChange={(e) => {
                      setForm({ ...form, email: e.target.value })
                      setErrors(prev => ({ ...prev, email: '' }))
                    }}
                    className="input-modern"
                  />
                  {errors.email && <span className="mt-1.5 block text-xs font-medium text-rose-600">{errors.email}</span>}
                </div>

                <div>
                  <label className="mb-2 block text-xs font-bold uppercase tracking-[0.14em] text-[var(--page-subtle)]">
                    Phone Number
                  </label>
                  <input
                    type="tel"
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    className="input-modern"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-xs font-bold uppercase tracking-[0.14em] text-[var(--page-subtle)]">
                    Location
                  </label>
                  <input
                    type="text"
                    value={form.location}
                    onChange={(e) => setForm({ ...form, location: e.target.value })}
                    className="input-modern"
                  />
                </div>
              </div>

              <div>
                <label className="mb-2 block text-xs font-bold uppercase tracking-[0.14em] text-[var(--page-subtle)]">
                  Bio
                </label>
                <textarea
                  rows="3"
                  value={form.bio}
                  onChange={(e) => setForm({ ...form, bio: e.target.value })}
                  className="input-modern resize-none"
                />
              </div>
            </div>
          </section>

          <section className="rounded-xl border border-[var(--page-border)] bg-[var(--page-card)] p-6 sm:p-8">
            <h2 className="font-heading text-xl font-semibold">Password &amp; Security</h2>
            <p className="mt-2 text-sm text-[var(--page-subtle)]">
              For security reasons, password changes are handled via email OTP verification.
            </p>
            <button
              type="button"
              onClick={() => window.location.href = '/forgot-password'}
              className="btn-secondary mt-5 text-rose-600 border-rose-200 hover:border-rose-400 hover:text-rose-700"
            >
              Reset Password via Email OTP
            </button>
          </section>

          <div className="flex flex-wrap items-center gap-4">
            <button type="submit" disabled={isUploading} className="btn-primary px-8 py-3.5">
              {isUploading ? 'Saving...' : 'Save Changes'}
            </button>

            {saved && (
              <span className="flex items-center gap-1.5 text-sm font-semibold text-emerald-600">
                <span className="material-icons-round text-base">check_circle</span>
                Profile updated successfully!
              </span>
            )}

            {error && (
              <span className="flex items-center gap-1.5 text-sm font-semibold text-rose-600">
                <span className="material-icons-round text-base">error</span>
                {error}
              </span>
            )}
          </div>
        </form>
      </main>

      <UserFooter />
    </div>
  )
}
