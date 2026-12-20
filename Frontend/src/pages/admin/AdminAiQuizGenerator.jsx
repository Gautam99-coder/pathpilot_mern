import { useEffect, useState } from 'react'
import AdminSidebar from '../../components/admin/AdminSidebar'
import { apiFetch } from '../../api'

export default function AdminAiQuizGenerator() {
  const [tab, setTab] = useState('generate') // generate | drafts | bank
  const [categories, setCategories] = useState([])
  const [paths, setPaths] = useState([])
  const [jobs, setJobs] = useState([])
  const [bank, setBank] = useState([])
  const [activeJob, setActiveJob] = useState(null)

  const [form, setForm] = useState({
    category: '',
    careerPathId: '',
    phaseIndex: 0,
    topic: '',
    difficulty: 'Medium',
    count: 5
  })

  const [bankSearch, setBankSearch] = useState('')
  const [busy, setBusy] = useState(false)
  const [regenIdx, setRegenIdx] = useState(null)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  const authHeaders = () => ({
    'Content-Type': 'application/json',
    Authorization: `Bearer ${localStorage.getItem('token')}`
  })

  const loadBootstrap = async () => {
    try {
      const [catRes, pathRes, jobRes] = await Promise.all([
        apiFetch('/api/career/categories'),
        apiFetch('/api/paths'),
        apiFetch('/api/admin/quizzes/jobs', { headers: authHeaders() })
      ])
      if (catRes.ok) setCategories(await catRes.json())
      if (pathRes.ok) setPaths(await pathRes.json())
      if (jobRes.ok) {
        const data = await jobRes.json()
        setJobs(data.items || [])
      }
    } catch {
      setError('Failed to load quiz generator data.')
    }
  }

  const loadBank = async () => {
    try {
      const qs = new URLSearchParams({ status: 'published', search: bankSearch }).toString()
      const res = await apiFetch(`/api/admin/quizzes/bank?${qs}`, { headers: authHeaders() })
      if (res.ok) {
        const data = await res.json()
        setBank(data.items || [])
      }
    } catch {
      setError('Failed to load question bank.')
    }
  }

  useEffect(() => {
    loadBootstrap()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    if (tab === 'bank') loadBank()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tab])

  const selectedPath = paths.find((p) => p._id === form.careerPathId) || null
  const phases = selectedPath?.phases || []

  const handleGenerate = async (e) => {
    e.preventDefault()
    setBusy(true)
    setError('')
    setMessage('')
    try {
      const res = await apiFetch('/api/admin/quizzes/generate', {
        method: 'POST',
        headers: authHeaders(),
        body: JSON.stringify({
          ...form,
          phaseIndex: Number(form.phaseIndex) || 0,
          count: Number(form.count) || 5
        })
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(data.message || 'Quiz generation failed.')
      setActiveJob(data.job)
      setMessage(
        `Generated ${data.validationSummary?.accepted || data.job?.questions?.length || 0} valid draft question(s). Review and edit before publishing.`
      )
      await loadBootstrap()
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  const updateQuestionField = (qIdx, field, value) => {
    setActiveJob((prev) => {
      if (!prev) return prev
      const next = [...prev.questions]
      next[qIdx] = { ...next[qIdx], [field]: value }
      return { ...prev, questions: next }
    })
  }

  const updateOption = (qIdx, optIdx, value) => {
    setActiveJob((prev) => {
      if (!prev) return prev
      const next = [...prev.questions]
      const oldOpt = next[qIdx].options[optIdx]
      const options = [...next[qIdx].options]
      options[optIdx] = value
      const correctAnswer = next[qIdx].correctAnswer === oldOpt ? value : next[qIdx].correctAnswer
      next[qIdx] = { ...next[qIdx], options, correctAnswer }
      return { ...prev, questions: next }
    })
  }

  const removeQuestion = (qIdx) => {
    setActiveJob((prev) => ({
      ...prev,
      questions: prev.questions.filter((_, i) => i !== qIdx)
    }))
  }

  const handleSaveDraft = async () => {
    if (!activeJob) return
    setBusy(true)
    setError('')
    setMessage('')
    try {
      const res = await apiFetch(`/api/admin/quizzes/jobs/${activeJob._id}`, {
        method: 'PUT',
        headers: authHeaders(),
        body: JSON.stringify({
          questions: activeJob.questions,
          careerPathId: activeJob.careerPath || form.careerPathId || null,
          phaseIndex: Number(activeJob.phaseIndex ?? form.phaseIndex ?? 0)
        })
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(data.message || 'Could not save draft.')
      setActiveJob(data)
      setMessage('Draft changes saved.')
      await loadBootstrap()
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  const handleRegenerateOne = async (qIdx) => {
    if (!activeJob) return
    setRegenIdx(qIdx)
    setError('')
    try {
      const res = await apiFetch(`/api/admin/quizzes/jobs/${activeJob._id}/regenerate-question`, {
        method: 'POST',
        headers: authHeaders(),
        body: JSON.stringify({ questionIndex: qIdx })
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(data.message || 'Could not regenerate question.')
      setActiveJob(data.job)
      setMessage(`Regenerated question #${qIdx + 1}.`)
    } catch (err) {
      setError(err.message)
    } finally {
      setRegenIdx(null)
    }
  }

  const handlePublish = async () => {
    if (!activeJob) return
    const targetPathId = activeJob.careerPath || form.careerPathId
    if (!targetPathId) {
      setError('Please select a target Career Path before publishing.')
      return
    }
    if (!window.confirm('Approve and publish these questions to the selected Career Path phase?')) return

    setBusy(true)
    setError('')
    setMessage('')
    try {
      // Save any local edits first
      await apiFetch(`/api/admin/quizzes/jobs/${activeJob._id}`, {
        method: 'PUT',
        headers: authHeaders(),
        body: JSON.stringify({ questions: activeJob.questions })
      })

      const res = await apiFetch(`/api/admin/quizzes/jobs/${activeJob._id}/publish`, {
        method: 'POST',
        headers: authHeaders(),
        body: JSON.stringify({
          careerPathId: targetPathId,
          phaseIndex: Number(activeJob.phaseIndex ?? form.phaseIndex ?? 0)
        })
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(data.message || 'Publish failed.')
      setActiveJob(data.job)
      setMessage(data.message || 'Quiz published!')
      await loadBootstrap()
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  const handleDeleteJob = async (jobId) => {
    if (!window.confirm('Delete this quiz generation job?')) return
    const res = await apiFetch(`/api/admin/quizzes/jobs/${jobId}`, {
      method: 'DELETE',
      headers: authHeaders()
    })
    if (res.ok) {
      if (activeJob?._id === jobId) setActiveJob(null)
      setMessage('Quiz job deleted.')
      await loadBootstrap()
    }
  }

  return (
    <div className="flex min-h-screen bg-[var(--page-bg)] text-[var(--page-fg)]">
      <AdminSidebar />
      <main className="min-w-0 flex-1 px-5 py-8 sm:px-8">
        <div className="mx-auto max-w-6xl">
          <p className="editorial-kicker">Admin Assessment Studio</p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight">AI Quiz Generator &amp; Question Bank</h1>
          <p className="mt-1 text-sm text-[var(--page-subtle)]">
            Generate structured MCQ drafts with Groq, edit or regenerate individual questions, and publish only after review.
          </p>

          <div className="mt-6 flex flex-wrap gap-2 border-b border-[var(--page-border)] pb-3">
            {[
              { id: 'generate', label: 'Generate Quiz' },
              { id: 'drafts', label: `Jobs & Drafts (${jobs.length})` },
              { id: 'bank', label: 'Question Bank' }
            ].map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={`rounded-lg px-4 py-2 text-sm font-semibold transition ${
                  tab === t.id
                    ? 'bg-primary text-white'
                    : 'bg-[var(--page-card)] text-[var(--page-subtle)] hover:text-[var(--page-fg)]'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          {message && (
            <div className="mt-5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
              {message}
            </div>
          )}
          {error && (
            <div className="mt-5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
              {error}
            </div>
          )}

          {tab === 'generate' && (
            <div className="mt-6 space-y-6">
              <form
                onSubmit={handleGenerate}
                className="rounded-2xl border border-[var(--page-border)] bg-[var(--page-card)] p-6"
              >
                <div className="grid gap-4 md:grid-cols-3">
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[var(--page-subtle)]">
                      Category / Stream
                    </label>
                    <select
                      className="input-modern"
                      value={form.category}
                      onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))}
                    >
                      <option value="">All / Auto</option>
                      {categories.map((c) => (
                        <option key={c.slug || c.name} value={c.name}>{c.name}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[var(--page-subtle)]">
                      Career Path (optional)
                    </label>
                    <select
                      className="input-modern"
                      value={form.careerPathId}
                      onChange={(e) => setForm((f) => ({ ...f, careerPathId: e.target.value, phaseIndex: 0 }))}
                    >
                      <option value="">Select career path</option>
                      {paths.map((p) => (
                        <option key={p._id} value={p._id}>{p.title}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[var(--page-subtle)]">
                      Phase / Module
                    </label>
                    <select
                      className="input-modern"
                      value={form.phaseIndex}
                      onChange={(e) => setForm((f) => ({ ...f, phaseIndex: Number(e.target.value) }))}
                      disabled={!phases.length}
                    >
                      {phases.length === 0 ? (
                        <option value={0}>Select a path first</option>
                      ) : (
                        phases.map((ph, idx) => (
                          <option key={idx} value={idx}>
                            Phase {idx + 1}: {ph.title}
                          </option>
                        ))
                      )}
                    </select>
                  </div>
                </div>

                <div className="mt-4 grid gap-4 md:grid-cols-4">
                  <div className="md:col-span-2">
                    <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[var(--page-subtle)]">
                      Topic *
                    </label>
                    <input
                      type="text"
                      required
                      className="input-modern"
                      placeholder="e.g., Indian Constitution Fundamental Rights, Financial Ratios, Human Anatomy"
                      value={form.topic}
                      onChange={(e) => setForm((f) => ({ ...f, topic: e.target.value }))}
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[var(--page-subtle)]">
                      Difficulty
                    </label>
                    <select
                      className="input-modern"
                      value={form.difficulty}
                      onChange={(e) => setForm((f) => ({ ...f, difficulty: e.target.value }))}
                    >
                      <option value="Easy">Easy</option>
                      <option value="Medium">Medium</option>
                      <option value="Hard">Hard</option>
                    </select>
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[var(--page-subtle)]">
                      Questions (1–20)
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={20}
                      className="input-modern"
                      value={form.count}
                      onChange={(e) => setForm((f) => ({ ...f, count: e.target.value }))}
                    />
                  </div>
                </div>

                <div className="mt-5 flex justify-end">
                  <button type="submit" disabled={busy} className="btn-primary">
                    {busy ? 'Generating Draft...' : 'Generate Draft Questions'}
                    <span className="material-icons-round text-base">auto_awesome</span>
                  </button>
                </div>
              </form>

              {activeJob && (
                <section className="rounded-2xl border border-[var(--page-border)] bg-[var(--page-card)] p-6">
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--page-border)] pb-4">
                    <div>
                      <span className={`inline-block rounded-full px-2.5 py-0.5 text-[11px] font-semibold uppercase ${
                        activeJob.status === 'published'
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-amber-100 text-amber-800'
                      }`}>
                        {activeJob.status}
                      </span>
                      <h2 className="mt-1.5 text-xl font-semibold">
                        Draft Review: {activeJob.topic} ({activeJob.questions.length} Qs)
                      </h2>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <button type="button" onClick={handleSaveDraft} disabled={busy} className="btn-secondary text-xs">
                        Save Draft
                      </button>
                      <button type="button" onClick={handlePublish} disabled={busy} className="btn-primary text-xs">
                        Approve &amp; Publish
                      </button>
                    </div>
                  </div>

                  <div className="mt-5 space-y-5">
                    {activeJob.questions.map((q, qIdx) => (
                      <div key={q._id || qIdx} className="rounded-xl border border-[var(--page-border)] p-4">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="text-xs font-semibold text-primary">
                            Question #{qIdx + 1} · {q.difficulty}
                          </span>
                          <div className="flex gap-2">
                            <button
                              type="button"
                              onClick={() => handleRegenerateOne(qIdx)}
                              disabled={regenIdx === qIdx}
                              className="text-xs font-medium text-primary hover:underline"
                            >
                              {regenIdx === qIdx ? 'Regenerating...' : 'Regenerate'}
                            </button>
                            <button
                              type="button"
                              onClick={() => removeQuestion(qIdx)}
                              className="text-xs font-medium text-rose-600 hover:underline"
                            >
                              Delete
                            </button>
                          </div>
                        </div>

                        <textarea
                          className="input-modern mt-2 text-sm"
                          rows={2}
                          value={q.question}
                          onChange={(e) => updateQuestionField(qIdx, 'question', e.target.value)}
                        />

                        <div className="mt-3 grid gap-2 sm:grid-cols-2">
                          {q.options.map((opt, optIdx) => (
                            <div key={optIdx} className="flex items-center gap-2">
                              <input
                                type="radio"
                                name={`correct-${qIdx}`}
                                checked={q.correctAnswer === opt}
                                onChange={() => updateQuestionField(qIdx, 'correctAnswer', opt)}
                                title="Mark as correct answer"
                              />
                              <input
                                type="text"
                                className="input-modern py-2 text-xs"
                                value={opt}
                                onChange={(e) => updateOption(qIdx, optIdx, e.target.value)}
                              />
                            </div>
                          ))}
                        </div>

                        <input
                          type="text"
                          className="input-modern mt-3 py-2 text-xs"
                          placeholder="Explanation for learners"
                          value={q.explanation || ''}
                          onChange={(e) => updateQuestionField(qIdx, 'explanation', e.target.value)}
                        />
                      </div>
                    ))}
                  </div>
                </section>
              )}
            </div>
          )}

          {tab === 'drafts' && (
            <div className="mt-6 space-y-3">
              {jobs.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-[var(--page-border)] p-10 text-center text-sm text-[var(--page-subtle)]">
                  No quiz generation jobs yet.
                </div>
              ) : (
                jobs.map((job) => (
                  <div
                    key={job._id}
                    className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[var(--page-border)] bg-[var(--page-card)] p-4"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${
                          job.status === 'published' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                        }`}>
                          {job.status}
                        </span>
                        <span className="text-xs text-[var(--page-subtle)]">{job.difficulty}</span>
                      </div>
                      <p className="mt-1 font-semibold">{job.topic}</p>
                      <p className="text-xs text-[var(--page-subtle)]">
                        {job.questions?.length || 0} questions · {job.careerPathTitle || 'Unassigned path'}
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setActiveJob(job)
                          setTab('generate')
                        }}
                        className="btn-secondary text-xs"
                      >
                        Open
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteJob(job._id)}
                        className="rounded-lg border border-rose-200 px-3 py-1.5 text-xs font-medium text-rose-600 hover:bg-rose-50"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {tab === 'bank' && (
            <div className="mt-6 space-y-4">
              <div className="flex gap-2">
                <input
                  type="text"
                  className="input-modern max-w-md"
                  placeholder="Search published questions..."
                  value={bankSearch}
                  onChange={(e) => setBankSearch(e.target.value)}
                />
                <button type="button" onClick={loadBank} className="btn-secondary text-xs">
                  Search
                </button>
              </div>

              {bank.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-[var(--page-border)] p-10 text-center text-sm text-[var(--page-subtle)]">
                  No published questions found in the question bank.
                </div>
              ) : (
                <div className="space-y-3">
                  {bank.map((item, idx) => (
                    <div key={`${item._id}-${idx}`} className="rounded-xl border border-[var(--page-border)] bg-[var(--page-card)] p-4">
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--page-subtle)]">
                        <span>{item.topic} · {item.difficulty}</span>
                        <span>{item.careerPathTitle || 'Bank'}</span>
                      </div>
                      <p className="mt-1.5 text-sm font-medium">{item.question}</p>
                      <p className="mt-1 text-xs text-emerald-700">Answer: {item.correctAnswer}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </main>
    </div>
  )
}
