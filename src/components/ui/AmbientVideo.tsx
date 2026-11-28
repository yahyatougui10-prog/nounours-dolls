import React from 'react'
import { assetUrl } from '../../lib/assets'

const videoSrc = assetUrl('/video/arona-sunset.mp4')
const posterSrc = assetUrl('/video/arona-sunset-poster.jpg')

const reducedMotionQuery = () =>
  typeof window !== 'undefined' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches

/**
 * The sunset is the boutique's ground, not a tint. It fills the viewport on
 * every route at native opacity behind the editorial content, which uses
 * softly translucent surfaces so the movie stays visible without getting in
 * the way of a single click.
 */
export const AmbientVideo: React.FC = () => {
  const [reducedMotion, setReducedMotion] = React.useState(reducedMotionQuery)
  const videoRef = React.useRef<HTMLVideoElement>(null)

  React.useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)')
    const onChange = (event: MediaQueryListEvent) => setReducedMotion(event.matches)
    query.addEventListener('change', onChange)
    return () => query.removeEventListener('change', onChange)
  }, [])

  React.useEffect(() => {
    if (reducedMotion) return
    const video = videoRef.current
    if (!video) return

    const syncPlayback = () => {
      if (document.hidden) {
        video.pause()
        return
      }
      void video.play().catch(() => {
        // Autoplay can be blocked; the poster remains as a full-frame image.
      })
    }

    document.addEventListener('visibilitychange', syncPlayback)
    syncPlayback()
    return () => document.removeEventListener('visibilitychange', syncPlayback)
  }, [reducedMotion])

  return (
    <div className="pointer-events-none fixed inset-0 z-[-1] overflow-hidden" aria-hidden="true">
      {reducedMotion ? (
        <img
          src={posterSrc}
          alt=""
          className="absolute inset-0 h-full w-full object-cover"
        />
      ) : (
        <video
          ref={videoRef}
          className="absolute inset-0 h-full w-full object-cover"
          poster={posterSrc}
          autoPlay
          muted
          loop
          playsInline
          preload="metadata"
          tabIndex={-1}
        >
          <source src={videoSrc} type="video/mp4" />
        </video>
      )}
    </div>
  )
}
