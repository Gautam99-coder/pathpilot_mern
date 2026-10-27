import logoMark from '../../assets/log_pathpilot.jpeg'

export default function BrandLogo({ className = '', textClassName = '', tagline = false }) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <img src={logoMark} alt="" className="h-10 w-10 rounded-xl object-cover" />
      <span className="leading-tight">
        <span className={`block font-bold tracking-tight ${textClassName}`}>PathPilot</span>
        {tagline && <span className="mt-1 block text-[10px] font-medium tracking-wide opacity-70">Your Path · Your Pace · Real Progress</span>}
      </span>
    </span>
  )
}
