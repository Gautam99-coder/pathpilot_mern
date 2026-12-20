export default function Stat({ value, label, sub, accent = false, className = '' }) {
  return (
    <div className={className}>
      <p className="font-mono-label text-[var(--ink-soft)]">{label}</p>
      <p
        className={`mt-2 font-display text-[clamp(2rem,3.6vw,3.1rem)] font-bold leading-none tracking-[-0.03em] ${
          accent ? 'text-[var(--signal)]' : 'text-[var(--ink)]'
        }`}
      >
        {value}
      </p>
      {sub && <p className="mt-1.5 text-xs text-[var(--ink-soft)]">{sub}</p>}
    </div>
  )
}
