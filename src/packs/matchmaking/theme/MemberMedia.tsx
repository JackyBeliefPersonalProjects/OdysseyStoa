'use client'

import { useState } from 'react'

export type MemberMediaItem =
  | { kind: 'photo'; id: string; src: string; thumb: string; alt: string }
  | { kind: 'video'; id: string; src: string; poster?: string; label: string }

/**
 * A member's photos and short video in one viewer: a tall stage showing the chosen item and a row
 * of thumbnails under it. The video plays in the stage like a phone short: muted, looping, with
 * controls, and only once the visitor picks it.
 */
export function MemberMedia({ items, name }: { items: MemberMediaItem[]; name: string }) {
  const [index, setIndex] = useState(0)
  const current = items[Math.min(index, items.length - 1)]
  if (!current) return <div className="mm-detail-frame"><div className="card-placeholder" /></div>
  return (
    <>
      <div className="mm-detail-frame">
        {current.kind === 'video' ? (
          <video
            key={current.id}
            className="mm-stage-video"
            src={current.src}
            poster={current.poster}
            controls
            autoPlay
            muted
            loop
            playsInline
            preload="metadata"
            aria-label={current.label}
          />
        ) : (
          // eslint-disable-next-line @next/next/no-img-element
          <img key={current.id} src={current.src} alt={current.alt || name} />
        )}
      </div>
      {items.length > 1 && (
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
    </>
  )
}
