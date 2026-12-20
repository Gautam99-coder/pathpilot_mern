const tones = {
  neutral: 'border-[var(--line)] text-[var(--ink-soft)] bg-transparent',
  signal: 'border-[var(--signal)] text-[var(--signal)] bg-[color-mix(in_srgb,var(--signal)_10%,transparent)]',
  brand: 'border-[var(--brand)] text-[var(--brand)] bg-[color-mix(in_srgb,var(--brand)_10%,transparent)]',
  success: 'border-[var(--success)] text-[var(--success)] bg-[color-mix(in_srgb,var(--success)_10%,transparent)]',
  warn: 'border-[var(--warn)] text-[var(--warn)] bg-[color-mix(in_srgb,var(--warn)_12%,transparent)]',
  danger: 'border-[var(--danger)] text-[var(--danger)] bg-[color-mix(in_srgb,var(--danger)_10%,transparent)]',
  dark: 'border-[var(--dark-line)] text-[var(--dark-soft)] bg-[var(--dark-surface)]'
}

export default function Tag({ tone = 'neutral', className = '', children }) {
  return (
    <span
      className={`font-mono-label inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[10px] leading-5 ${
        tones[tone] || tones.neutral
      } ${className}`}
    >
      {children}
    </span>
  )
}
