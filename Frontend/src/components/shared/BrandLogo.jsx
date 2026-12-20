export default function BrandLogo({ className = '', textClassName = '', tagline = false }) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <svg viewBox="0 0 36 36" className="h-9 w-9 shrink-0" fill="none" aria-hidden="true">
        <rect width="36" height="36" rx="10" fill="#0B0F1D" />
        <rect x="1.5" y="1.5" width="33" height="33" rx="8.5" stroke="rgba(255,255,255,0.14)" />
        {/* Multi-color cerebral prism mark */}
        <path d="M9 11.5 L27 8.5 L20.5 18 L9 11.5 Z" fill="#FF6A2B" />
        <path d="M27 8.5 L21.5 27.5 L20.5 18 L27 8.5 Z" fill="#5B3DF0" />
        <circle cx="12.5" cy="23.5" r="3.2" fill="#D7F36B" />
      </svg>
      <span className="leading-tight">
        <span className={`font-display block font-extrabold tracking-[-0.03em] ${textClassName}`}>
          Path<span className="text-[#FF6A2B]">Pilot</span>
        </span>
        {tagline && (
          <span className="mt-0.5 block font-mono-label text-[9px] opacity-75">
            FREE CURATED CAREERS · ALL STREAMS
          </span>
        )}
      </span>
    </span>
  )
}
