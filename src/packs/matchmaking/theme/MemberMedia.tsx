'use client'

import { useCallback, useEffect, useState } from 'react'

export type MemberMediaItem =
  | { kind: 'photo'; id: string; src: string; thumb: string; alt: string }
  | { kind: 'video'; id: string; src: string; poster?: string; label: string }

/** How long a photo stays before the viewer moves on by itself. */
const PHOTO_MS = 4000

/**
 * A member's photos and short video in one viewer: a tall stage showing one item, arrows to go
 * back and forward, and a row of thumbnails under it.
 *
 * It moves on by itself: photos after a few seconds, the video when it ends. That stops while the
 * pointer or keyboard focus is on the viewer, while the tab is hidden, and for visitors who asked
 * their device for less motion (they also get the video paused, with controls).
 */
export function MemberMedia({
  items,
  name,
  labels,
}: {
  items: MemberMediaItem[]
  name: string
  labels: { prev: string; next: string }
}) {
  const [index, setIndex] = useState(0)
  const [held, setHeld] = useState(false)
  const [reducedMotion, setReducedMotion] = useState(false)
  const count = items.length
  const current = items[Math.min(index, count - 1)]
  const go = useCallback((step: number) => setIndex((i) => (i + step + count) % count), [count])

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    const sync = () => setReducedMotion(mq.matches)
    sync()
    mq.addEventListener('change', sync)
    return () => mq.removeEventListener('change', sync)
  }, [])

  const auto = count > 1 && !held && !reducedMotion
  // Photos advance on a timer; the video advances from its own "ended" event below.
  useEffect(() => {
    if (!auto || current?.kind !== 'photo') return
    const timer = window.setTimeout(() => {
      if (!document.hidden) go(1)
    }, PHOTO_MS)
    return () => window.clearTimeout(timer)
  }, [auto, current, index, go])

  if (!current) {
    return (
      <div className="mm-detail-frame">
        <div className="card-placeholder" />
      </div>
    )
  }
  return (
    <div
      onMouseEnter={() => setHeld(true)}
      onMouseLeave={() => setHeld(false)}
      onFocus={() => setHeld(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setHeld(false)
      }}
    >
      <div className="mm-detail-frame">
        {current.kind === 'video' ? (
          <video
            key={current.id}
            className="mm-stage-video"
            src={current.src}
            poster={current.poster}
            controls
            autoPlay={!reducedMotion}
            muted
            // Alone, or while the visitor is holding the viewer, the clip repeats; otherwise it
            // plays once and the viewer moves on.
            loop={!auto}
            onEnded={() => auto && go(1)}
            playsInline
            preload="metadata"
            aria-label={current.label}
          />
        ) : (
          // eslint-disable-next-line @next/next/no-img-element
          <img key={current.id} src={current.src} alt={current.alt || name} />
        )}
        {count > 1 && (
          <>
            <button type="button" className="mm-nav is-prev" aria-label={labels.prev} onClick={() => go(-1)}>
              ‹
            </button>
            <button type="button" className="mm-nav is-next" aria-label={labels.next} onClick={() => go(1)}>
              ›
            </button>
          </>
        )}
      </div>
      {count > 1 && (
        <div className="mm-thumbs" role="group" aria-label={name}>
          {items.map((item, i) => (
            <button
              key={item.id}
              type="button"
              className={`mm-thumb${item.kind === 'video' ? ' is-video' : ''}`}
              aria-pressed={i === index}
              aria-label={item.kind === 'video' ? item.label : item.alt || `${name} ${i + 1}`}
              onClick={() => setIndex(i)}
            >
              {item.kind === 'photo' ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={item.thumb} alt="" loading="lazy" />
              ) : item.poster ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={item.poster} alt="" loading="lazy" />
              ) : (
                <span className="mm-thumb-blank" />
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
