import BrandLogo from './BrandLogo'

export default function PathPilotLoader({ label = 'Preparing your learning journey...', fullPage = true }) {
  return (
    <div
      className={`flex items-center justify-center ${fullPage ? 'min-h-[65vh] bg-[var(--page-bg)] px-6 py-16' : 'px-4 py-8'}`}
      role="status"
      aria-live="polite"
    >
      <div className="flex flex-col items-center text-center">
        <BrandLogo textClassName="text-xl" />
        <p className="mt-4 text-sm font-medium text-[var(--page-subtle)]">{label}</p>
        <div className="mt-4 h-1 w-40 overflow-hidden rounded-full bg-[var(--page-border)]">
          <span className="animate-violet-trail block h-full w-1/2 rounded-full bg-primary" />
        </div>
      </div>
    </div>
  )
}
