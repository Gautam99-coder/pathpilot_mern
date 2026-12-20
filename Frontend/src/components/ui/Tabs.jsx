export default function Tabs({ tabs = [], activeId, onChange, className = '' }) {
  return (
    <div
      role="tablist"
      className={`flex flex-wrap gap-1 border-b border-[var(--line)] ${className}`}
    >
      {tabs.map((tab) => {
        const isActive = tab.id === activeId
        return (
          <button
            key={tab.id}
            role="tab"
            type="button"
            aria-selected={isActive}
            onClick={() => onChange(tab.id)}
            className={`relative -mb-px flex min-h-11 items-center gap-2 border-b-2 px-4 text-sm font-medium transition-colors ${
              isActive
                ? 'border-[var(--signal)] text-[var(--ink)]'
                : 'border-transparent text-[var(--ink-soft)] hover:text-[var(--ink)]'
            }`}
          >
            <span>{tab.label}</span>
            {tab.count !== undefined && (
              <span className="font-mono-label rounded-full bg-[var(--paper-2)] px-2 py-0.5 text-[10px] text-[var(--ink-soft)]">
                {tab.count}
              </span>
            )}
          </button>
        )
      })}
    </div>
  )
}
