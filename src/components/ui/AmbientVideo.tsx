import React from 'react'
import { assetUrl } from '../../lib/assets'

const videoSrc = assetUrl('/video/arona-sunset.mp4')
const posterSrc = assetUrl('/video/arona-sunset-poster.jpg')

const reducedMotionQuery = () =>
  typeof window !== 'undefined' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches

/**
 * A quiet, site-wide sunset layer. It sits above page backgrounds but below
 * navigation and dialogs, so every route gets the same atmosphere without
 * intercepting a single click.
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
        // Autoplay can be blocked by the browser; the poster remains visible.
      })
    }

    document.addEventListener('visibilitychange', syncPlayback)
    syncPlayback()
    return () => document.removeEventListener('visibilitychange', syncPlayback)
  }, [reducedMotion])

  return (
    <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden" aria-hidden="true">
      {reducedMotion ? (
        <img
          src={posterSrc}
          alt=""
          className="absolute inset-0 h-full w-full object-cover opacity-[0.08] mix-blend-multiply"
        />
      ) : (
        <video
          ref={videoRef}
          className="absolute inset-0 h-full w-full object-cover opacity-[0.14] mix-blend-multiply"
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
