import { Component, lazy, Suspense, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { Send, X, MessageSquare } from 'lucide-react'
import { apiFetch } from '@/api'
import PathPilotGuide from './PathPilotGuide'

const PilotGuide3D = lazy(() => import('../three/PilotGuide3D'))

class PilotModelBoundary extends Component {
  state = { failed: false }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  render() {
    return this.state.failed ? this.props.fallback : this.props.children
  }
}

function PilotVisual({ compact = false }) {
  return (
    <PilotModelBoundary fallback={<PathPilotGuide size="sm" showOrbit={false} className="h-full w-full" />}>
      <PilotGuide3D compact={compact} className="pointer-events-none" />
    </PilotModelBoundary>
  )
}

const QUICK_REPLIES = [
  'Best careers in Commerce?',
  'Medical options after 12th?',
  'How to prepare for IAS / UPSC?'
]

const GUEST_TIPS = {
  commerce: 'Popular Commerce routes include CA, CS, CMA, Banking, Financial Analysis, Economics, and MBA. Sign in to build a personalized roadmap!',
  medical: 'Healthcare spans MBBS (AIIMS/NEET), BDS, Nursing, Pharmacy, Physiotherapy, and Public Health. Sign in to save your profile and explore options!',
  upsc: 'Civil Services (IAS/IPS) preparation starts with NCERT foundations, Polity, Economy, and current affairs. Sign in to organize your study plan!',
  roadmap: 'Pick a field from Roadmaps, or open Path Finder for a quick 3-step check. Sign in to get AI-guided plans with verified resources!'
}

/**
 * PilotFriendWidget — Free-floating (NO circle border) 3D Pilot chatbot companion.
 * Floats directly on screen, reacts to page scroll, and can be dragged anywhere.
 */
export default function PilotFriendWidget() {
  const [open, setOpen] = useState(false)
  const [pos, setPos] = useState({ x: 18, y: 18 })
  const dragRef = useRef({ dragging: false, moved: false, startX: 0, startY: 0, origX: 18, origY: 18 })

  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      text: 'Hey! I’m your 3D Pilot Guide. Drag me anywhere on the screen—I move with you as you scroll! Ask me about Engineering, AIIMS/Medical, IAS, Finance, or Design.'
    }
  ])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)

  const onPointerDown = (e) => {
    dragRef.current = {
      dragging: true,
      moved: false,
      startX: e.clientX,
      startY: e.clientY,
      origX: pos.x,
      origY: pos.y
    }
    e.currentTarget.setPointerCapture?.(e.pointerId)
  }

  const onPointerMove = (e) => {
    if (!dragRef.current.dragging) return
    const dx = dragRef.current.startX - e.clientX
    const dy = dragRef.current.startY - e.clientY
    if (Math.abs(dx) > 4 || Math.abs(dy) > 4) dragRef.current.moved = true

    const maxRight = Math.max(18, window.innerWidth - 130)
    const maxBottom = Math.max(18, window.innerHeight - 130)
    setPos({
      x: Math.min(Math.max(12, dragRef.current.origX + dx), maxRight),
      y: Math.min(Math.max(12, dragRef.current.origY + dy), maxBottom)
    })
  }

  const onPointerUp = (isBubbleClick = false) => {
    const wasMoved = dragRef.current.moved
    dragRef.current.dragging = false
    dragRef.current.moved = false
    if (isBubbleClick && !wasMoved) setOpen((o) => !o)
  }

  const sendMessage = async (textOverride) => {
    const text = (textOverride ?? input).trim()
    if (!text || loading) return
    setInput('')
    setMessages((prev) => [...prev, { role: 'user', text }])

    const token = localStorage.getItem('token')
    if (!token) {
      const lower = text.toLowerCase()
      const reply = lower.includes('commerce') || lower.includes('finance') || lower.includes('ca')
        ? GUEST_TIPS.commerce
        : lower.includes('medical') || lower.includes('doctor') || lower.includes('aiims')
          ? GUEST_TIPS.medical
          : lower.includes('ias') || lower.includes('upsc') || lower.includes('govt')
            ? GUEST_TIPS.upsc
            : GUEST_TIPS.roadmap
      setMessages((prev) => [...prev, { role: 'assistant', text: reply }])
      return
    }

    setLoading(true)
    try {
      const res = await apiFetch('/api/career/assistant', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          message: text,
          history: messages.slice(-6).map((m) => ({ role: m.role, content: m.text }))
        })
      })
      const data = await res.json().catch(() => ({}))
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          text: res.ok ? data.reply : (data.message || 'Could not reach AI right now. Try again shortly.')
        }
      ])
    } catch {
      setMessages((prev) => [...prev, { role: 'assistant', text: 'Connection issue — please try again.' }])
    } finally {
      setLoading(false)
    }
  }

  return (
    <div
      className="fixed z-[95] h-36 w-28 select-none"
      style={{ right: `${pos.x}px`, bottom: `${pos.y}px` }}
    >
      {open && (
        <section
          role="dialog"
          aria-label="Chat with Pilot Friend"
          className="absolute bottom-[calc(100%-4px)] right-0 mb-2 flex w-[min(300px,calc(100vw-32px))] flex-col rounded-[22px] rounded-br-md border border-[var(--line)] bg-[var(--surface)] p-3 text-[var(--ink)] shadow-[var(--shadow-raised)]"
        >
          <div className="mb-2 flex items-center justify-between gap-3">
            <p className="font-display text-sm font-bold">Pilot Friend</p>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close chat bubble"
              className="flex h-8 w-8 items-center justify-center rounded-full text-[var(--ink-soft)] hover:bg-[var(--paper)] hover:text-[var(--ink)]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <div className="max-h-40 space-y-2 overflow-y-auto text-xs leading-relaxed" aria-live="polite">
            {messages.slice(-4).map((m, i) => (
              <p key={`${m.role}-${i}`} className={m.role === 'user' ? 'ml-6 rounded-2xl rounded-br-sm bg-[var(--paper-2)] px-3 py-2' : 'mr-4 rounded-2xl rounded-bl-sm bg-[var(--paper)] px-3 py-2'}>
                {m.text}
              </p>
            ))}
            {loading && <p className="text-[var(--ink-soft)]">Pilot is thinking…</p>}
          </div>
          {messages.length === 1 && (
            <div className="mt-2 flex flex-wrap gap-1.5">
              {QUICK_REPLIES.map((q) => (
                <button key={q} type="button" onClick={() => sendMessage(q)} className="rounded-full border border-[var(--line)] px-2.5 py-1 text-[10px] font-medium hover:border-[var(--signal)] hover:text-[var(--signal)]">
                  {q}
                </button>
              ))}
            </div>
          )}
          <form onSubmit={(e) => { e.preventDefault(); sendMessage() }} className="mt-3 flex items-center gap-2 border-t border-[var(--line)] pt-2">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              aria-label="Message Pilot Friend"
              placeholder="Ask me anything…"
              className="min-w-0 flex-1 rounded-full border border-[var(--line)] bg-[var(--paper)] px-3 py-2 text-xs outline-none focus:border-[var(--signal)]"
            />
            <button type="submit" aria-label="Send message" className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#FF6A2B] text-white hover:bg-[#E24F12]">
              <Send className="h-4 w-4" />
            </button>
          </form>
          {!localStorage.getItem('token') && <p className="mt-2 text-center text-[10px] text-[var(--ink-soft)]"><Link to="/login" className="font-semibold text-[var(--signal)] hover:underline">Sign in</Link> for full AI answers</p>}
          <span className="absolute -bottom-1.5 right-7 h-3 w-3 rotate-45 border-b border-r border-[var(--line)] bg-[var(--surface)]" aria-hidden="true" />
        </section>
      )}

      <button
          type="button"
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={() => onPointerUp(true)}
          aria-label={open ? 'Close Pilot Friend chat' : 'Chat with 3D Pilot Guide'}
          aria-expanded={open}
          title="Drag me or chat with Pilot Friend"
          className="group absolute bottom-0 right-0 flex h-36 w-28 cursor-grab flex-col items-center justify-end bg-transparent p-0 transition-transform hover:scale-105 active:cursor-grabbing"
        >
          <span className="pointer-events-none absolute top-0 rounded-full bg-[#0E1220] px-2.5 py-1 font-mono-label text-[9px] text-white shadow-md group-hover:bg-[#FF6A2B]">{open ? 'CLOSE CHAT' : 'ASK PILOT'}</span>
          <div className="pointer-events-none h-28 w-28">
            <Suspense fallback={<MessageSquare className="m-auto mt-10 h-7 w-7 text-[#FF6A2B]" />}>
              <PilotVisual compact />
            </Suspense>
          </div>
        </button>
    </div>
  )
}
