import { Link } from 'react-router-dom'
import { Button } from '../components/ui'

export default function NotFound() {
  return (
    <main className="paper-grain flex min-h-screen flex-col items-center justify-center bg-[var(--paper)] px-6 py-20 text-center text-[var(--ink)]">
      <svg viewBox="0 0 260 64" className="mb-8 h-14 w-64" fill="none" aria-hidden="true">
        <path d="M 10 44 C 70 10, 120 56, 175 24" stroke="var(--ink)" strokeWidth="2" />
        <path d="M 175 24 L 220 14" stroke="var(--signal)" strokeWidth="1.5" strokeDasharray="5 6" />
        <circle cx="10" cy="44" r="4" fill="var(--ink)" />
        <circle cx="175" cy="24" r="5" fill="var(--signal)" />
        <text x="226" y="18" fill="var(--ink-soft)" fontSize="11" fontFamily="DM Mono, monospace">?</text>
      </svg>

      <p className="font-mono-label text-[var(--signal)]">ERROR 404 · OFF ROUTE</p>
      <h1 className="mt-3 font-display text-[clamp(2.5rem,6vw,4.5rem)] font-extrabold leading-[0.95] tracking-[-0.03em]">
        This waypoint doesn&apos;t{' '}
        <span className="font-serif-accent font-normal text-[1.06em]">exist.</span>
      </h1>
      <p className="mt-4 max-w-md text-base text-[var(--ink-soft)]">
        The page may have moved or the URL may be mistyped. Head back to the main flight plan.
      </p>
      <Button as={Link} to="/" variant="primary" size="lg" arrow className="mt-8">
        Return home
      </Button>
    </main>
  )
}
