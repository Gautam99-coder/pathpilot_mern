export default function Skeleton({ className = 'h-4 w-full' }) {
  return <div className={`skeleton rounded-[4px] ${className}`} aria-hidden="true" />
}
