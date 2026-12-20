import { apiFetch } from '@/api';
import { useState } from 'react'
import UserNavbar from '../../components/user/UserNavbar'
import UserFooter from '../../components/user/UserFooter'

export default function UserContact() {
  const [form, setForm] = useState({
    fullName: localStorage.getItem('userName') || '',
    email: localStorage.getItem('userEmail') || '',
    subject: '',
    message: ''
  })
  const [errors, setErrors] = useState({})
  const [submitted, setSubmitted] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [serverError, setServerError] = useState('')

  const validate = async (e) => {
    e.preventDefault()
    const errs = {}
    if (!form.fullName.trim()) errs.fullName = 'Full name required'
    if (!form.email.match(/^[^ ]+@[^ ]+\.[a-z]{2,}$/i)) errs.email = 'Valid email required'
    if (!form.subject.trim()) errs.subject = 'Subject required'
    if (!form.message.trim()) errs.message = 'Message required'
    setErrors(errs)
    if (Object.keys(errs).length !== 0) return

    try {
      setSubmitting(true)
      setServerError('')
      const res = await apiFetch('/api/auth/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: form.fullName.trim(),
          email: form.email.trim(),
          subject: form.subject.trim(),
          message: form.message.trim(),
          source: 'user'
        })
      })

      const data = await res.json()
      if (!res.ok) {
        throw new Error(data.message || 'Failed to send message')
      }

      setSubmitted(true)
    } catch (error) {
      setServerError(error.message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="cerebral-grid flex min-h-screen flex-col bg-[var(--page-bg)] text-[var(--page-fg)] antialiased">
      <UserNavbar />

      <section className="cerebral-dark border-b border-white/10 py-12 md:py-16">
        <div className="mx-auto max-w-7xl px-6 md:px-10 lg:px-12">
          <p className="font-mono-label text-[#D7F36B]">LEARNER FEEDBACK &amp; COURSE REQUESTS</p>
          <h1 className="hero-heading mt-3 font-display text-4xl font-extrabold tracking-tight text-white sm:text-5xl">
            Suggest a course or <span className="font-serif-accent font-normal text-[#FF6A2B]">get support.</span>
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-white/75 sm:text-base">
            Want to request a new skill roadmap, share a great YouTube playlist for us to verify, or ask a question? Send a note directly to the PathPilot curriculum team.
          </p>
        </div>
      </section>

      <main className="flex-grow py-12">
        <div className="mx-auto max-w-7xl px-6 md:px-10 lg:px-12">
          <div className="grid gap-10 lg:grid-cols-[1.35fr_0.65fr]">
            <div className="rounded-3xl border border-[var(--line)] bg-[var(--surface)] p-6 shadow-[var(--shadow-paper)] sm:p-10">
              <h2 className="font-heading text-2xl font-semibold">Send us a message</h2>

              {submitted ? (
                <div className="mt-8 rounded-xl border border-emerald-200 bg-emerald-50 p-8 text-center" role="status">
                  <span className="material-icons-round text-5xl text-emerald-600">check_circle</span>
                  <h3 className="mt-4 font-heading text-2xl font-semibold text-emerald-950">Message Sent!</h3>
                  <p className="mt-2 text-sm text-emerald-800">Our team will review your feedback or course suggestion shortly.</p>
                  <button
                    type="button"
                    onClick={() => { setSubmitted(false); setForm(f => ({ ...f, subject: '', message: '' })) }}
                    className="btn-secondary mt-6"
                  >
                    Send another message
                  </button>
                </div>
              ) : (
                <form onSubmit={validate} className="mt-6 space-y-6" noValidate>
                  <div className="grid gap-6 md:grid-cols-2">
                    <div>
                      <label className="mb-2 block text-xs font-bold uppercase tracking-[0.14em] text-[var(--page-subtle)]">Full Name</label>
                      <input type="text" value={form.fullName} onChange={e => setForm({ ...form, fullName: e.target.value })} className="input-modern" placeholder="Your name" />
                      {errors.fullName && <span className="mt-1.5 block text-xs font-medium text-rose-600">{errors.fullName}</span>}
                    </div>
                    <div>
                      <label className="mb-2 block text-xs font-bold uppercase tracking-[0.14em] text-[var(--page-subtle)]">Email Address</label>
                      <input type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} className="input-modern" placeholder="you@email.com" />
                      {errors.email && <span className="mt-1.5 block text-xs font-medium text-rose-600">{errors.email}</span>}
                    </div>
                  </div>
                  <div>
                    <label className="mb-2 block text-xs font-bold uppercase tracking-[0.14em] text-[var(--page-subtle)]">Subject / Course Request</label>
                    <input type="text" value={form.subject} onChange={e => setForm({ ...form, subject: e.target.value })} className="input-modern" placeholder="e.g., Request: Docker & Kubernetes Roadmap" />
                    {errors.subject && <span className="mt-1.5 block text-xs font-medium text-rose-600">{errors.subject}</span>}
                  </div>
                  <div>
                    <label className="mb-2 block text-xs font-bold uppercase tracking-[0.14em] text-[var(--page-subtle)]">Message</label>
                    <textarea rows="5" value={form.message} onChange={e => setForm({ ...form, message: e.target.value })} className="input-modern resize-none" placeholder="Describe the course topic or question..." />
                    {errors.message && <span className="mt-1.5 block text-xs font-medium text-rose-600">{errors.message}</span>}
                  </div>
                  {serverError && <p className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">{serverError}</p>}
                  <button type="submit" disabled={submitting} className="btn-primary w-full py-3.5">
                    {submitting ? 'Submitting...' : 'Submit Message'} →
                  </button>
                </form>
              )}
            </div>

            <aside className="space-y-4">
              <div className="rounded-xl border border-[var(--page-border)] bg-[var(--page-card)] p-6">
                <p className="editorial-kicker">How Suggestions Work</p>
                <p className="mt-3 text-sm leading-6 text-[var(--page-subtle)]">
                  Messages submitted here go straight to the PathPilot admin inbox. Popular course requests are prioritized by our curriculum team and published with curated YouTube lessons, PDFs, and quizzes.
                </p>
              </div>
              <div className="rounded-xl border border-[var(--page-border)] bg-[var(--page-card)] p-6">
                <p className="text-xs font-bold uppercase tracking-[0.14em] text-[var(--page-subtle)]">Support Email</p>
                <p className="mt-1 font-medium">support@pathpilot.io</p>
              </div>
            </aside>
          </div>
        </div>
      </main>

      <UserFooter />
    </div>
  )
}
