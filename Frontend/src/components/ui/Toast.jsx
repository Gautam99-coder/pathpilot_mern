import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react'

const styles = {
  success: {
    border: 'border-[var(--success)]',
    text: 'text-[var(--success)]',
    Icon: CheckCircle2
  },
  error: {
    border: 'border-[var(--danger)]',
    text: 'text-[var(--danger)]',
    Icon: AlertCircle
  },
  info: {
    border: 'border-[var(--brand)]',
    text: 'text-[var(--brand)]',
    Icon: Info
  }
}

export default function Toast({ type = 'info', message, onClose, className = '' }) {
  if (!message) return null
  const cfg = styles[type] || styles.info
  const { Icon } = cfg

  return (
    <div
      role={type === 'error' ? 'alert' : 'status'}
      className={`flex items-start gap-3 rounded-[4px] border-l-[3px] border border-[var(--line)] ${cfg.border} bg-[var(--surface)] px-4 py-3 text-sm text-[var(--ink)] shadow-[var(--shadow-paper)] ${className}`}
    >
      <Icon className={`mt-0.5 h-4 w-4 shrink-0 ${cfg.text}`} strokeWidth={1.75} aria-hidden="true" />
      <p className="flex-1 leading-snug">{message}</p>
      {onClose && (
        <button
          type="button"
          onClick={onClose}
          aria-label="Dismiss message"
          className="text-[var(--ink-soft)] hover:text-[var(--ink)]"
        >
          <X className="h-4 w-4" strokeWidth={1.75} />
        </button>
      )}
    </div>
  )
}
