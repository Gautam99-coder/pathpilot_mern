import { useEffect, useState } from 'react'
import BrandLogo from './BrandLogo'

const INTRO_KEY = 'pathpilot-intro-seen'

export default function PathPilotIntro() {
  const [visible, setVisible] = useState(() => {
    try { return !sessionStorage.getItem(INTRO_KEY) } catch { return false }
  })
  const [reducedMotion, setReducedMotion] = useState(false)

  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)')
    const update = () => setReducedMotion(media.matches)
    update()
    media.addEventListener?.('change', update)
    return () => media.removeEventListener?.('change', update)
  }, [])

  useEffect(() => {
    if (!visible) return undefined
    let timeout
    try { sessionStorage.setItem(INTRO_KEY, '1') } catch { /* Session storage can be unavailable in private contexts. */ }
    const minimum = reducedMotion ? 350 : 1600
    timeout = window.setTimeout(() => setVisible(false), minimum)
    return () => window.clearTimeout(timeout)
  }, [visible, reducedMotion])

  if (!visible) return null
  return (
    <div className={`pathpilot-intro ${reducedMotion ? 'pathpilot-intro-static' : ''}`} role="status" aria-live="polite" aria-label="Preparing your learning journey">
      <div className="intro-particles" aria-hidden="true">{Array.from({ length: 12 }, (_, i) => <i key={i} style={{ '--particle': i }} />)}</div>
      <svg className="intro-route" viewBox="0 0 600 90" aria-hidden="true"><path d="M10 68 C130 68 110 18 236 44 S365 80 590 18" /><circle cx="10" cy="68" r="4" /></svg>
      {!reducedMotion && <div className="intro-planes" aria-hidden="true">{[0, 1, 2, 3].map(plane => <i key={plane}><svg viewBox="0 0 40 40"><path d="M3 18.3 36 4 23.4 36l-5.2-12.5L3 18.3Zm15.2 5.2 6.2-7.1-8.4 5.2 2.2 1.9Z" /></svg></i>)}</div>}
      <div className="intro-brand"><BrandLogo className="flex-col gap-4" textClassName="text-5xl sm:text-6xl" tagline /><span className="intro-caption">Preparing your learning journey...</span><div className="intro-progress" aria-hidden="true"><span /></div></div>
    </div>
  )
}
