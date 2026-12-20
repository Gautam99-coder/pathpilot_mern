/**
 * ProgressRoute — Waypoint-style progress indicator replacing plain progress bars.
 */
export default function ProgressRoute({
  percent = 0,
  waypoints = 5,
  label,
  showPercent = true,
  className = ''
}) {
  const clamped = Math.max(0, Math.min(100, Math.round(percent)))
  const dotCount = Math.max(2, Math.min(12, waypoints))

  return (
    <div className={className}>
      {(label || showPercent) && (
        <div className="mb-2 flex items-center justify-between gap-2">
          <span className="font-mono-label text-[var(--ink-soft)]">
            {label || 'ROUTE PROGRESS'}
          </span>
          {showPercent && (
            <span className="font-mono-label text-[var(--signal)]">{clamped}%</span>
          )}
        </div>
      )}
      <div className="relative flex h-4 items-center" role="progressbar" aria-valuenow={clamped} aria-valuemin={0} aria-valuemax={100}>
        <div className="h-[2px] w-full bg-[var(--line)]" />
        <div
          className="absolute left-0 h-[2px] bg-[var(--signal)] transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
          style={{ width: `${clamped}%` }}
        />
        <div className="absolute inset-x-0 flex items-center justify-between">
          {Array.from({ length: dotCount }).map((_, idx) => {
            const threshold = (idx / (dotCount - 1)) * 100
            const reached = clamped >= threshold && (clamped > 0 || idx === 0)
            return (
              <span
                key={idx}
                className={`block h-2.5 w-2.5 rounded-full border-2 transition-colors duration-300 ${
                  reached
                    ? 'border-[var(--signal)] bg-[var(--signal)]'
                    : 'border-[var(--line)] bg-[var(--surface)]'
                }`}
              />
            )
          })}
        </div>
      </div>
    </div>
  )
}
