export default function EmptyState({
  kicker = 'NO WAYPOINTS YET',
  title,
  description,
  action,
  className = ''
}) {
  return (
    <div
      className={`flex flex-col items-center justify-center rounded-[10px] border border-dashed border-[var(--line)] bg-[var(--paper-2)]/40 px-6 py-14 text-center ${className}`}
    >
      {/* Minimal route-line SVG illustration */}
      <svg
        viewBox="0 0 180 40"
        className="mb-5 h-10 w-44"
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M 10 26 C 45 6, 85 36, 125 14 C 145 4, 160 20, 170 20"
          stroke="var(--line)"
          strokeWidth="1.5"
          strokeDasharray="4 5"
        />
        <circle cx="10" cy="26" r="4" fill="var(--signal)" />
        <circle cx="90" cy="24" r="3.5" fill="var(--surface)" stroke="var(--ink-soft)" strokeWidth="1.5" />
        <circle cx="170" cy="20" r="4" fill="var(--surface)" stroke="var(--line)" strokeWidth="1.5" />
      </svg>

      <p className="font-mono-label text-[var(--signal)]">{kicker}</p>
      <h3 className="mt-2 font-display text-2xl font-bold text-[var(--ink)]">{title}</h3>
      {description && (
        <p className="mt-2 max-w-md text-sm leading-6 text-[var(--ink-soft)]">{description}</p>
      )}
      {action && <div className="mt-6">{action}</div>}
    </div>
  )
}
