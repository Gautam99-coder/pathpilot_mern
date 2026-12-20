import { apiFetch } from '@/api'
import { useState } from 'react'
import { CheckCircle2 } from 'lucide-react'
import GuestNavbar from '../../components/guest/GuestNavbar'
import GuestFooter from '../../components/guest/GuestFooter'
import { Button, Input, SectionHeader, Textarea, Toast } from '../../components/ui'

export default function GuestContact() {
  const [form, setForm] = useState({ fullName: '', email: '', subject: '', message: '' })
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
          source: 'guest'
        })
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.message || 'Failed to send message')
      setSubmitted(true)
    } catch (error) {
      setServerError(error.message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="cerebral-grid flex min-h-screen flex-col bg-[var(--paper)] text-[var(--ink)]">
      <GuestNavbar />

      <section className="cerebral-dark border-b border-white/10 py-12 md:py-16">
        <div className="mx-auto max-w-[1400px] px-6 md:px-10 lg:px-14">
          <p className="font-mono-label text-[#D7F36B]">CONTACT &amp; SUGGESTIONS</p>
          <h1 className="mt-3 font-display text-4xl font-extrabold tracking-tight text-white sm:text-5xl">
            Request a route or ask a <span className="font-serif-accent font-normal text-[#FF6A2B]">question.</span>
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-white/75 sm:text-base">
            Looking for a career path, exam guide, or creator playlist we should curate next? Send a note—our team reviews every submission.
          </p>
        </div>
      </section>

      <main className="mx-auto w-full max-w-[1400px] flex-1 px-6 py-12 md:px-10 md:py-16 lg:px-14">
        <div className="grid gap-12 lg:grid-cols-[0.85fr_1.15fr]">
          <div className="space-y-5">
            <div className="cerebral-card rounded-3xl border border-[#FF6A2B]/30 bg-[#FF6A2B]/10 p-6">
              <p className="font-mono-label text-[#FF6A2B]">COURSE SUGGESTIONS</p>
              <h2 className="mt-2 font-display text-xl font-extrabold text-[var(--ink)]">Tell us what to curate next</h2>
              <p className="mt-2 text-sm leading-6 text-[var(--ink-soft)]">
                Include the role, exam, or academic stream you want added. We verify YouTube playlists and official docs before publishing.
              </p>
            </div>
            <div className="cerebral-card rounded-3xl border border-[#5B3DF0]/30 bg-[#5B3DF0]/10 p-6">
              <p className="font-mono-label text-[#5B3DF0]">RESPONSE EXPECTATION</p>
              <h2 className="mt-2 font-display text-xl font-extrabold text-[var(--ink)]">Direct admin inbox</h2>
              <p className="mt-2 text-sm leading-6 text-[var(--ink-soft)]">
                Messages go straight to the PathPilot curriculum &amp; support inbox and receive replies via email.
              </p>
            </div>
          </div>

          <div className="rounded-3xl border border-[var(--line)] bg-[var(--surface)] p-6 shadow-[var(--shadow-paper)] sm:p-10">
            {submitted ? (
              <div className="py-12 text-center" role="status">
                <CheckCircle2 className="mx-auto h-12 w-12 text-[var(--success)]" strokeWidth={1.5} />
                <h2 className="mt-4 font-display text-3xl font-bold text-[var(--ink)]">Message sent</h2>
                <p className="mt-2 text-sm text-[var(--ink-soft)]">
                  Thank you for reaching out. Our team will review your note shortly.
                </p>
              </div>
            ) : (
              <form onSubmit={validate} className="space-y-5" noValidate>
                {serverError && <Toast type="error" message={serverError} onClose={() => setServerError('')} />}
                <div className="grid gap-5 sm:grid-cols-2">
                  <Input
                    id="contact-name"
                    label="Full name"
                    value={form.fullName}
                    onChange={(e) => setForm((f) => ({ ...f, fullName: e.target.value }))}
                    error={errors.fullName}
                  />
                  <Input
                    id="contact-email"
                    type="email"
                    label="Email address"
                    value={form.email}
                    onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
                    error={errors.email}
                  />
                </div>
                <Input
                  id="contact-subject"
                  label="Subject"
                  value={form.subject}
                  onChange={(e) => setForm((f) => ({ ...f, subject: e.target.value }))}
                  error={errors.subject}
                />
                <Textarea
                  id="contact-message"
                  label="Message"
                  rows={5}
                  value={form.message}
                  onChange={(e) => setForm((f) => ({ ...f, message: e.target.value }))}
                  error={errors.message}
                />
                <Button type="submit" variant="primary" size="lg" arrow disabled={submitting}>
                  {submitting ? 'Sending...' : 'Send message'}
                </Button>
              </form>
            )}
          </div>
        </div>
      </main>

      <GuestFooter />
    </div>
  )
}
