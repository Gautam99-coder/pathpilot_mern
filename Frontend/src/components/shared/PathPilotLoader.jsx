import BrandLogo from './BrandLogo'

export default function PathPilotLoader({ label = 'Preparing your learning journey...', fullPage = true }) {
  return (
    <div className={`flex items-center justify-center ${fullPage ? 'min-h-[60vh] bg-background-light px-6 py-16' : 'px-4 py-8'}`} role="status" aria-live="polite">
      <div className="flex flex-col items-center text-center">
        <BrandLogo textClassName="text-xl" />
        <p className="mt-5 text-sm font-medium text-slate-600">{label}</p>
        <div className="mt-4 h-1 w-36 overflow-hidden rounded-full bg-violet-100"><span className="animate-violet-trail block h-full w-1/2 rounded-full bg-gradient-to-r from-violet-400 to-primary" /></div>
      </div>
    </div>
  )
}
