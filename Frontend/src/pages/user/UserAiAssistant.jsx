import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Sparkles } from 'lucide-react'
import { apiFetch } from '../../api'

const QUICK_PROMPTS = [
  'Help me plan my weekly study schedule based on my active roadmap.',
  'What free resources should I prioritize first for my career goal?',
  'Compare two realistic career options in my academic stream.'
]

const PRO_PROMPTS = [
  'Build a detailed 30-day exam & milestone readiness checklist for my career goal.',
  'Analyze my weak topics and suggest a structured daily revision routine.'
]

export default function UserAiAssistant() {
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      content: 'Hi! I am your PathPilot AI Career Assistant. I use your saved student profile and active roadmap to help with career choices, study planning, free resources, and assessment prep.'
    }
  ])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [usage, setUsage] = useState(null)
  const [plan, setPlan] = useState('free')
  const [error, setError] = useState('')

  useEffect(() => {
    const token = localStorage.getItem('token')
    if (!token) return
    apiFetch('/api/subscriptions/me', { headers: { Authorization: `Bearer ${token}` } })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data?.plan) setPlan(data.plan)
      })
      .catch(() => {})
  }, [])

  const sendMessage = async (textToSend) => {
    const message = (textToSend ?? input).trim()
    if (!message || loading) return

    const nextHistory = [...messages, { role: 'user', content: message }]
    setMessages(nextHistory)
    setInput('')
    setLoading(true)
    setError('')

    try {
      const token = localStorage.getItem('token')
      const res = await apiFetch('/api/career/assistant', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          message,
          history: messages.slice(-6)
        })
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(data.message || 'Assistant could not respond.')
      setMessages([...nextHistory, { role: 'assistant', content: data.reply }])
      if (data.usage) {
        setUsage(data.usage)
        if (data.usage.plan) setPlan(data.usage.plan)
      }
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="mx-auto flex max-w-4xl flex-col px-5 py-8 sm:px-8 sm:py-10">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="editorial-kicker">AI Career Assistant</p>
          <div className="mt-2 flex items-center gap-3">
            <h1 className="text-3xl font-extrabold tracking-tight text-[var(--ink)]">Ask PathPilot</h1>
            <span className={`font-mono-label inline-flex items-center gap-1 rounded-full px-3 py-1 text-[10px] ${
              plan === 'pro'
                ? 'bg-[#FF6A2B] text-white'
                : 'border border-[var(--line)] bg-[var(--surface)] text-[var(--ink-soft)]'
            }`}>
              <Sparkles className="h-3 w-3" /> {plan === 'pro' ? 'PRO POWER ACTIVE' : 'FREE PLAN'}
            </span>
          </div>
        </div>
        {usage?.limit && (
          <span className="rounded-full border border-[var(--line)] bg-[var(--surface)] px-3 py-1 text-xs font-medium text-[var(--ink-soft)]">
            {usage.used} / {usage.limit} messages today ({usage.plan})
          </span>
        )}
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        {QUICK_PROMPTS.map((prompt) => (
          <button
            key={prompt}
            type="button"
            onClick={() => sendMessage(prompt)}
            className="cursor-pointer rounded-full border border-[var(--line)] bg-[var(--surface)] px-3 py-1.5 text-xs text-[var(--ink-soft)] transition hover:border-[var(--signal)] hover:text-[var(--signal)]"
          >
            {prompt}
          </button>
        ))}

        {plan === 'pro' ? (
          PRO_PROMPTS.map((prompt) => (
            <button
              key={prompt}
              type="button"
              onClick={() => sendMessage(prompt)}
              className="cursor-pointer rounded-full border border-[#FF6A2B]/40 bg-[#FF6A2B]/10 px-3 py-1.5 text-xs font-semibold text-[#FF6A2B] transition hover:bg-[#FF6A2B] hover:text-white"
            >
              ⚡ {prompt}
            </button>
          ))
        ) : (
          <Link
            to="/workspace/plans"
            className="rounded-full border border-dashed border-[#FF6A2B] px-3 py-1.5 text-xs font-semibold text-[#FF6A2B] hover:bg-[#FF6A2B]/10"
          >
            Unlock Pro Study Powers →
          </Link>
        )}
      </div>

      <div className="mt-5 flex min-h-[380px] flex-1 flex-col gap-4 rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-5">
        <div className="flex-1 space-y-4 overflow-y-auto pr-1">
          {messages.map((msg, idx) => (
            <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div
                className={`max-w-[85%] whitespace-pre-wrap rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                  msg.role === 'user'
                    ? 'bg-[#0E1220] text-white'
                    : 'border border-[var(--line)] bg-[var(--paper)] text-[var(--ink)]'
                }`}
              >
                {msg.content}
              </div>
            </div>
          ))}
          {loading && <div className="text-xs text-[var(--ink-soft)]">Thinking...</div>}
        </div>

        {error && (
          <div className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700">
            {error}
          </div>
        )}

        <form
          onSubmit={(e) => {
            e.preventDefault()
            sendMessage()
          }}
          className="flex items-center gap-2 border-t border-[var(--line)] pt-3"
        >
          <input
            type="text"
            className="input-modern flex-1"
            placeholder="Ask about careers, study plans, exams, or free resources..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
            maxLength={1500}
          />
          <button type="submit" disabled={loading || !input.trim()} className="btn-primary">
            Send
          </button>
        </form>
      </div>
    </div>
  )
}
