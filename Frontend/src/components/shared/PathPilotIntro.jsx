import { useEffect, useState } from 'react'
import BrandLogo from './BrandLogo'

/**
 * PathPilotIntro — Short (<1.6s), once-per-session, skippable route-draw intro.
 */
export default function PathPilotIntro() {
  const [visible, setVisible] = useState(() => {
    if (typeof window === 'undefined') return false
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    if (reduced) return false
    try {
      if (sessionStorage.getItem('pathpilot-intro-seen') === '1') return false
      sessionStorage.setItem('pathpilot-intro-seen', '1')
      return true
    } catch {
      return false
    }
  })

  useEffect(() => {
    if (!visible) return undefined
    const timer = window.setTimeout(() => setVisible(false), 1450)
    return () => window.clearTimeout(timer)
  }, [visible])

  if (!visible) return null

  return (
    <div
      onClick={() => setVisible(false)}
      role="button"
      tabIndex={0}
      aria-label="Skip intro"
      onKeyDown={(e) => {
        if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') setVisible(false)
      }}
      className="fixed inset-0 z-[1000] flex cursor-pointer flex-col items-center justify-center bg-[#0E1220] text-[#F4F1EA]"
    >
      <svg viewBox="0 0 280 56" className="mb-5 h-12 w-64" fill="none" aria-hidden="true">
        <path
          d="M 10 42 C 70 8, 130 50, 195 18 C 225 4, 250 28, 270 20"
          stroke="#FF6A2B"
          strokeWidth="2"
          strokeDasharray="360"
          strokeDashoffset="0"
        />
        <circle cx="10" cy="42" r="4" fill="#F4F1EA" />
        <circle cx="140" cy="34" r="3.5" fill="#FF6A2B" />
        <circle cx="270" cy="20" r="4.5" fill="#FF6A2B" />
      </svg>
      <BrandLogo textClassName="text-2xl text-[#F4F1EA]" />
      <p className="font-mono-label mt-4 text-[#9EA5B8]">CHARTING YOUR ROUTE · CLICK TO SKIP</p>
    </div>
  )
}
