/**
 * RouteFallbackSvg — Static high-craft aviation route illustration shown on
 * mobile (<768px), reduced-motion, or saveData connections in place of WebGL.
 */
export default function RouteFallbackSvg({ className = '' }) {
  return (
    <div className={`relative flex h-full w-full items-center justify-center ${className}`} aria-hidden="true">
      <svg viewBox="0 0 420 340" className="h-full w-full max-w-[440px]" fill="none">
        {/* Subtle chart grid */}
        <path d="M40 60 H380 M40 130 H380 M40 200 H380 M40 270 H380" stroke="var(--line)" strokeWidth="0.75" strokeDasharray="2 6" />
        <path d="M100 30 V310 M210 30 V310 M320 30 V310" stroke="var(--line)" strokeWidth="0.75" strokeDasharray="2 6" />

        {/* Concentric compass rings */}
        <circle cx="210" cy="170" r="118" stroke="var(--line)" strokeWidth="1" strokeDasharray="4 6" />
        <circle cx="210" cy="170" r="76" stroke="var(--line)" strokeWidth="0.9" />

        {/* Sweeping flight route ribbon */}
        <path
          d="M 52 252 C 115 245, 130 140, 210 158 C 280 174, 295 82, 368 88"
          stroke="var(--ink)"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
        <path
          d="M 52 252 C 115 245, 130 140, 210 158 C 280 174, 295 82, 368 88"
          stroke="var(--signal)"
          strokeWidth="1.25"
          strokeDasharray="6 7"
          strokeLinecap="round"
        />

        {/* Waypoint spheres */}
        <circle cx="52" cy="252" r="7" fill="var(--surface)" stroke="var(--ink)" strokeWidth="2" />
        <circle cx="145" cy="182" r="6" fill="var(--surface)" stroke="var(--ink)" strokeWidth="2" />
        <circle cx="210" cy="158" r="8" fill="var(--signal)" />
        <circle cx="210" cy="158" r="14" stroke="var(--signal)" strokeWidth="1" opacity="0.4" />
        <circle cx="298" cy="116" r="6" fill="var(--surface)" stroke="var(--ink)" strokeWidth="2" />
        <circle cx="368" cy="88" r="8" fill="var(--ink)" />
        <circle cx="368" cy="88" r="3" fill="var(--signal)" />

        {/* Low-poly paper plane */}
        <g transform="translate(216 142) rotate(-18)">
          <path d="M 0 0 L 28 -10 L 14 14 L 11 4 Z" fill="var(--signal)" stroke="var(--ink)" strokeWidth="1.2" />
        </g>

        {/* Coordinate labels */}
        <text x="44" y="278" fill="var(--ink-soft)" fontSize="9" fontFamily="DM Mono, monospace">DEP · 01</text>
        <text x="190" y="138" fill="var(--signal)" fontSize="9" fontFamily="DM Mono, monospace">WPT · 03</text>
        <text x="334" y="72" fill="var(--ink)" fontSize="9" fontFamily="DM Mono, monospace">DEST · 05</text>
      </svg>
    </div>
  )
}
