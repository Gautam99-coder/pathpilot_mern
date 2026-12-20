import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { apiFetch } from '../../api'

const EDUCATION_LEVELS = [
  'High School (Class 9–10)',
  'Higher Secondary (Class 11–12)',
  'Diploma / Vocational',
  'Undergraduate',
  'Postgraduate',
  'Working Professional'
]

const FALLBACK_STREAMS = [
  'Technology & Engineering',
  'Medical & Healthcare',
  'Commerce & Finance',
  'Science & Research',
  'Arts & Humanities',
  'Design & Creative',
  'Business & Management',
  'Government Examinations',
  'Other Career Paths'
]

export default function UserOnboarding() {
  const navigate = useNavigate()
  const [step, setStep] = useState(1)
  const [streams, setStreams] = useState(FALLBACK_STREAMS)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const [form, setForm] = useState({
    educationLevel: '',
    currentQualification: '',
    stream: '',
    subjects: '',
    interests: '',
    skills: '',
    experienceLevel: 'beginner',
    careerGoal: '',
    preferredLearningTime: '1–2 hours/day',
    targetTimeline: '6 months'
  })

  useEffect(() => {
    const token = localStorage.getItem('token')
    const headers = token ? { Authorization: `Bearer ${token}` } : {}

    Promise.all([
      apiFetch('/api/career/categories').then((r) => (r.ok ? r.json() : [])),
      apiFetch('/api/career/profile', { headers }).then((r) => (r.ok ? r.json() : null))
    ])
      .then(([cats, profile]) => {
        if (Array.isArray(cats) && cats.length) {
          setStreams(cats.map((c) => c.name))
        }
        if (profile) {
          setForm({
            educationLevel: profile.educationLevel || '',
            currentQualification: profile.currentQualification || '',
            stream: profile.stream || '',
            subjects: (profile.subjects || []).join(', '),
            interests: (profile.interests || []).join(', '),
            skills: (profile.skills || []).join(', '),
            experienceLevel: profile.experienceLevel || 'beginner',
            careerGoal: profile.careerGoal || '',
            preferredLearningTime: profile.preferredLearningTime || '1–2 hours/day',
            targetTimeline: profile.targetTimeline || '6 months'
          })
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  const update = (key, value) => setForm((prev) => ({ ...prev, [key]: value }))

  const handleSave = async (e) => {
    e.preventDefault()
    setSaving(true)
    setError('')
    setSuccess('')

    try {
      const token = localStorage.getItem('token')
      const res = await apiFetch('/api/career/profile', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          ...form,
          subjects: form.subjects.split(',').map((s) => s.trim()).filter(Boolean),
          interests: form.interests.split(',').map((s) => s.trim()).filter(Boolean),
          skills: form.skills.split(',').map((s) => s.trim()).filter(Boolean),
          onboardingCompleted: true
        })
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(data.message || 'Could not save career profile.')
      setSuccess('Your career profile has been saved. Ready to discover matching careers!')
      setTimeout(() => navigate('/workspace/discover'), 900)
    } catch (err) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <div className="mx-auto max-w-3xl px-6 py-12">
        <div className="skeleton h-8 w-56 rounded-lg" />
        <div className="skeleton mt-4 h-64 w-full rounded-xl" />
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-3xl px-5 py-8 sm:px-8 sm:py-10">
      <p className="editorial-kicker">Step {step} of 3 · Student Profile</p>
      <h1 className="mt-2 text-3xl font-semibold tracking-tight text-[var(--page-fg)] sm:text-4xl">
        Tell us about your learning journey
      </h1>
      <p className="mt-2 text-sm text-[var(--page-subtle)]">
        PathPilot supports every educational stream — from Medicine, Law, and Commerce to Engineering, Design, and Government Exams.
      </p>

      <div className="mt-6 flex items-center gap-2">
        {[1, 2, 3].map((s) => (
          <button
            key={s}
            type="button"
            onClick={() => setStep(s)}
            className={`h-2 flex-1 rounded-full transition-colors ${
              s <= step ? 'bg-primary' : 'bg-[var(--page-border)]'
            }`}
            aria-label={`Go to step ${s}`}
          />
        ))}
      </div>

      <form onSubmit={handleSave} className="mt-8 rounded-2xl border border-[var(--page-border)] bg-[var(--page-card)] p-6 sm:p-8">
        {error && (
          <div className="mb-5 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
            {error}
          </div>
        )}
        {success && (
          <div className="mb-5 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
            {success}
          </div>
        )}

        {step === 1 && (
          <div className="space-y-5">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-[var(--page-fg)]">Education level</label>
              <select
                className="input-modern"
                value={form.educationLevel}
                onChange={(e) => update('educationLevel', e.target.value)}
                required
              >
                <option value="">Select your current level</option>
                {EDUCATION_LEVELS.map((lvl) => (
                  <option key={lvl} value={lvl}>{lvl}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-[var(--page-fg)]">Current qualification / degree</label>
              <input
                type="text"
                className="input-modern"
                placeholder="e.g., Class 12 Biology, B.Com, B.Tech, BA Psychology"
                value={form.currentQualification}
                onChange={(e) => update('currentQualification', e.target.value)}
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-[var(--page-fg)]">Primary academic stream</label>
              <div className="grid gap-2.5 sm:grid-cols-2">
                {streams.map((streamName) => (
                  <button
                    key={streamName}
                    type="button"
                    onClick={() => update('stream', streamName)}
                    className={`rounded-lg border px-3.5 py-2.5 text-left text-sm font-medium transition ${
                      form.stream === streamName
                        ? 'border-primary bg-sage text-primary'
                        : 'border-[var(--page-border)] text-[var(--page-fg)] hover:border-primary/50'
                    }`}
                  >
                    {streamName}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-5">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-[var(--page-fg)]">Subjects or focus areas (comma-separated)</label>
              <input
                type="text"
                className="input-modern"
                placeholder="e.g., Economics, Accountancy, Biology, Design Thinking, Polity"
                value={form.subjects}
                onChange={(e) => update('subjects', e.target.value)}
              />
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-[var(--page-fg)]">Career interests (comma-separated)</label>
              <input
                type="text"
                className="input-modern"
                placeholder="e.g., Public policy, Healthcare research, Financial analysis, UX design"
                value={form.interests}
                onChange={(e) => update('interests', e.target.value)}
              />
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-[var(--page-fg)]">Current skills (comma-separated)</label>
              <input
                type="text"
                className="input-modern"
                placeholder="e.g., Writing, Excel, Figma, Python, Public speaking"
                value={form.skills}
                onChange={(e) => update('skills', e.target.value)}
              />
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-[var(--page-fg)]">Experience level</label>
              <div className="flex flex-wrap gap-2.5">
                {['beginner', 'intermediate', 'advanced'].map((lvl) => (
                  <button
                    key={lvl}
                    type="button"
                    onClick={() => update('experienceLevel', lvl)}
                    className={`rounded-lg border px-4 py-2 text-sm font-medium capitalize transition ${
                      form.experienceLevel === lvl
                        ? 'border-primary bg-sage text-primary'
                        : 'border-[var(--page-border)] text-[var(--page-subtle)] hover:border-primary/50'
                    }`}
                  >
                    {lvl}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-5">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-[var(--page-fg)]">Target career goal</label>
              <input
                type="text"
                className="input-modern"
                placeholder="e.g., Chartered Accountant, Clinical Psychologist, Civil Services, Data Analyst"
                value={form.careerGoal}
                onChange={(e) => update('careerGoal', e.target.value)}
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-sm font-medium text-[var(--page-fg)]">Preferred study time</label>
                <select
                  className="input-modern"
                  value={form.preferredLearningTime}
                  onChange={(e) => update('preferredLearningTime', e.target.value)}
                >
                  <option value="30–60 mins/day">30–60 mins/day</option>
                  <option value="1–2 hours/day">1–2 hours/day</option>
                  <option value="2–4 hours/day">2–4 hours/day</option>
                  <option value="Weekends only">Weekends only</option>
                </select>
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-[var(--page-fg)]">Target timeline</label>
                <select
                  className="input-modern"
                  value={form.targetTimeline}
                  onChange={(e) => update('targetTimeline', e.target.value)}
                >
                  <option value="3 months">3 months</option>
                  <option value="6 months">6 months</option>
                  <option value="1 year">1 year</option>
                  <option value="2+ years">2+ years</option>
                </select>
              </div>
            </div>

            <div className="rounded-lg border border-[var(--page-border)] bg-[var(--page-muted)] p-4 text-xs leading-relaxed text-[var(--page-subtle)]">
              You can update your profile anytime. Official exam dates and eligibility requirements should always be verified on the respective conducting authority website.
            </div>
          </div>
        )}

        <div className="mt-8 flex items-center justify-between gap-3 border-t border-[var(--page-border)] pt-5">
          {step > 1 ? (
            <button type="button" onClick={() => setStep((s) => s - 1)} className="btn-secondary">
              Back
            </button>
          ) : (
            <span />
          )}

          {step < 3 ? (
            <button
              type="button"
              onClick={() => setStep((s) => s + 1)}
              className="btn-primary"
              disabled={step === 1 && (!form.educationLevel || !form.stream)}
            >
              Continue
              <span className="material-icons-round text-base">arrow_forward</span>
            </button>
          ) : (
            <button type="submit" disabled={saving} className="btn-primary">
              {saving ? 'Saving...' : 'Save & Discover Careers'}
              <span className="material-icons-round text-base">auto_awesome</span>
            </button>
          )}
        </div>
      </form>
    </div>
  )
}
