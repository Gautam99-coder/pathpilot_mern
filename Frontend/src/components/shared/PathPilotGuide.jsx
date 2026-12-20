/**
 * PathPilotGuide — Original stylized pilot guide illustration with subtle CSS motion.
 * Note: Lightweight vector/editorial mascot designed to keep bundles fast and crisp
 * on all screens. Can be swapped for a Three.js `.glb` model later behind the same API.
 */
export default function PathPilotGuide({ className = '', size = 'md', showOrbit = true, dark = false }) {
  const sizes = {
    sm: 'w-20 h-20',
    md: 'w-56 h-56 sm:w-64 sm:h-64',
    lg: 'w-72 h-72 sm:w-80 sm:h-80 lg:w-96 lg:h-96'
  }

  return (
    <div
      className={`relative inline-flex items-center justify-center select-none ${sizes[size] || sizes.md} ${className}`}
      role="img"
      aria-label="PathPilot Guide — your friendly career pilot companion"
    >
      {showOrbit && (
        <svg
          viewBox="0 0 320 320"
          className="absolute inset-0 h-full w-full pointer-events-none"
          aria-hidden="true"
        >
          <circle
            cx="160"
            cy="160"
            r="142"
            fill="none"
            stroke={dark ? 'rgba(234,229,255,0.16)' : '#DEDED8'}
            strokeWidth="1"
            strokeDasharray="4 8"
          />
          <circle
            cx="160"
            cy="160"
            r="112"
            fill="none"
            stroke={dark ? 'rgba(104,69,237,0.35)' : 'rgba(104,69,237,0.2)'}
            strokeWidth="1"
          />
          <circle cx="272" cy="112" r="4.5" fill="#D97852" />
          <circle cx="52" cy="196" r="4" fill="#6845ED" />
          <path
            d="M 48 196 Q 120 262 248 216"
            fill="none"
            stroke={dark ? 'rgba(217,120,82,0.5)' : 'rgba(217,120,82,0.45)'}
            strokeWidth="1.2"
          />
        </svg>
      )}

      <svg
        viewBox="0 0 240 240"
        className="relative z-10 h-full w-full drop-shadow-[0_18px_28px_rgba(17,20,38,0.12)]"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="ppSuit" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="100%" stopColor="#EAE5FF" />
          </linearGradient>
          <linearGradient id="ppViolet" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#7C5CF2" />
            <stop offset="100%" stopColor="#5132C9" />
          </linearGradient>
          <linearGradient id="ppVisor" x1="0" y1="0" x2="1" y2="0.8">
            <stop offset="0%" stopColor="#17192B" />
            <stop offset="65%" stopColor="#262A4A" />
            <stop offset="100%" stopColor="#4638A8" />
          </linearGradient>
        </defs>

        {/* Soft base shadow */}
        <ellipse
          cx="120"
          cy="214"
          rx="44"
          ry="8"
          fill={dark ? 'rgba(0,0,0,0.35)' : 'rgba(17,20,38,0.09)'}
        />

        {/* Pilot body / jacket */}
        <path
          d="M78 148 C78 134 96 126 120 126 C144 126 162 134 162 148 L168 188 C168 196 156 202 120 202 C84 202 72 196 72 188 Z"
          fill="url(#ppSuit)"
          stroke="#111426"
          strokeWidth="2.2"
        />

        {/* Violet shoulder epaulettes & collar scarf */}
        <path
          d="M84 134 Q120 154 156 134 L152 148 Q120 166 88 148 Z"
          fill="url(#ppViolet)"
        />
        <rect x="74" y="138" width="16" height="8" rx="4" fill="#6845ED" />
        <rect x="150" y="138" width="16" height="8" rx="4" fill="#6845ED" />

        {/* Orange compass badge */}
        <circle cx="138" cy="166" r="8" fill="#D97852" />
        <path d="M138 160 L141 166 L138 172 L135 166 Z" fill="#FFFFFF" />

        {/* Head / Helmet */}
        <rect
          x="68"
          y="48"
          width="104"
          height="84"
          rx="40"
          fill="url(#ppSuit)"
          stroke="#111426"
          strokeWidth="2.4"
        />

        {/* Pilot headset ear cups */}
        <rect x="57" y="78" width="15" height="32" rx="7.5" fill="url(#ppViolet)" stroke="#111426" strokeWidth="2" />
        <rect x="168" y="78" width="15" height="32" rx="7.5" fill="url(#ppViolet)" stroke="#111426" strokeWidth="2" />

        {/* Pilot cap brim / stripe */}
        <path
          d="M86 58 Q120 38 154 58 L148 64 Q120 48 92 64 Z"
          fill="url(#ppViolet)"
        />
        <circle cx="120" cy="49" r="5" fill="#D97852" />

        {/* Expressive visor */}
        <rect
          x="82"
          y="74"
          width="76"
          height="40"
          rx="18"
          fill="url(#ppVisor)"
        />
        {/* Visor highlight */}
        <path d="M94 82 Q112 78 134 82" fill="none" stroke="rgba(255,255,255,0.28)" strokeWidth="3" strokeLinecap="round" />

        {/* Friendly eyes */}
        <circle cx="105" cy="95" r="5" fill="#FFFFFF" />
        <circle cx="135" cy="95" r="5" fill="#FFFFFF" />
        <circle cx="106.5" cy="94" r="2" fill="#6845ED" />
        <circle cx="136.5" cy="94" r="2" fill="#6845ED" />

        {/* Warm smile arc */}
        <path
          d="M112 104 Q120 110 128 104"
          fill="none"
          stroke="#EAE5FF"
          strokeWidth="2.4"
          strokeLinecap="round"
        />

        {/* Headset mic boom */}
        <path
          d="M65 104 Q74 120 98 118"
          fill="none"
          stroke="#111426"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
        <circle cx="100" cy="118" r="3.5" fill="#D97852" />

        {/* Stylized outstretched waving wing-arm */}
        <path
          d="M162 150 Q186 142 194 124"
          fill="none"
          stroke="#FFFFFF"
          strokeWidth="12"
          strokeLinecap="round"
        />
        <path
          d="M162 150 Q186 142 194 124"
          fill="none"
          stroke="#111426"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <circle cx="195" cy="122" r="7" fill="#6845ED" stroke="#111426" strokeWidth="1.8" />
      </svg>
    </div>
  )
}
