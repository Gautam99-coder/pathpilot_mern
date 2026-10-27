import { useEffect, useRef, useState } from 'react'

export default function AmbientVideo({ src, poster, className = '', lazy = false }) {
  const wrapperRef = useRef(null)
  const [ready, setReady] = useState(() => !lazy || !('IntersectionObserver' in window))
  const [reducedMotion, setReducedMotion] = useState(false)

  useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)')
    const update = () => setReducedMotion(query.matches)
    update()
    query.addEventListener?.('change', update)
    return () => query.removeEventListener?.('change', update)
  }, [])

  useEffect(() => {
    if (!lazy || !wrapperRef.current || !('IntersectionObserver' in window)) {
      return undefined
    }
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setReady(true)
        observer.disconnect()
      }
    }, { rootMargin: '180px' })
    observer.observe(wrapperRef.current)
    return () => observer.disconnect()
  }, [lazy])

  return (
    <div ref={wrapperRef} className={`video-fallback absolute inset-0 overflow-hidden ${className}`} style={{ backgroundImage: `url(${poster})` }} aria-hidden="true">
      {!reducedMotion && ready && <video className="absolute inset-0 h-full w-full object-cover motion-reduce:hidden" autoPlay muted loop playsInline preload="none" poster={poster}>
        <source src={src} type="video/mp4" />
      </video>}
    </div>
  )
}
