'use client'

import { Children, type ReactNode, useCallback, useEffect, useRef, useState } from 'react'

export interface AutoScrollLabels {
  /** "Show item {n}" */
  goTo: string
  pause: string
  play: string
}

const fill = (s: string, n: number) => s.replace('{n}', String(n))

/**
 * A scroll-snap list that gently moves to the next item every few seconds. It scrolls along
 * whichever axis overflows (CSS decides: a vertical column on desktop, a swipe row on phones).
 * It stops while the visitor hovers, focuses, touches it or the page is out of view, never moves
 * when the visitor asked for reduced motion, and has dots plus a pause button (WCAG 2.2.2).
 * Without JavaScript it is still a plain scrollable list.
 */
export function AutoScroll({
  children,
  className,
  labels,
  intervalMs = 5000,
}: {
  children: ReactNode
  className?: string
  labels: AutoScrollLabels
  intervalMs?: number
}) {
  const ref = useRef<HTMLDivElement>(null)
  const count = Children.count(children)
  const [active, setActive] = useState(0)
  const [paused, setPaused] = useState(false)
  const [reduced, setReduced] = useState(false)
  const holds = useRef({ hover: false, focus: false, touchUntil: 0, visible: true })

  const geometry = useCallback(() => {
    const el = ref.current
    if (!el) return null
    const vertical = el.scrollHeight > el.clientHeight + 4
    const items = Array.from(el.children) as HTMLElement[]
    const pos = vertical ? el.scrollTop : el.scrollLeft
    const max = vertical ? el.scrollHeight - el.clientHeight : el.scrollWidth - el.clientWidth
    const starts = items.map(
      (it) =>
        (vertical ? it.offsetTop : it.offsetLeft) -
        (vertical ? items[0].offsetTop : items[0].offsetLeft),
    )
    return { el, vertical, pos, max, starts }
  }, [])

  const scrollToIndex = useCallback(
    (i: number) => {
      const g = geometry()
      if (!g || !g.starts.length) return
      const target = Math.min(g.starts[Math.max(0, Math.min(i, g.starts.length - 1))], g.max)
      g.el.scrollTo({
        [g.vertical ? 'top' : 'left']: target,
        behavior: reduced ? 'auto' : 'smooth',
      })
    },
    [geometry, reduced],
  )

  // Which item is at the start of the view (for the dots).
  useEffect(() => {
    const el = ref.current
    if (!el) return
    let frame = 0
    const onScroll = () => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => {
        const g = geometry()
        if (!g) return
        const atEnd = g.pos >= g.max - 4
        let idx = 0
        g.starts.forEach((s, i) => {
          if (Math.abs(s - g.pos) < Math.abs(g.starts[idx] - g.pos)) idx = i
        })
        setActive(atEnd && g.max > 0 ? g.starts.length - 1 : idx)
      })
    }
    el.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      el.removeEventListener('scroll', onScroll)
      cancelAnimationFrame(frame)
    }
  }, [geometry])

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    const update = () => setReduced(mq.matches)
    update()
    mq.addEventListener('change', update)
    return () => mq.removeEventListener('change', update)
  }, [])

  useEffect(() => {
    const el = ref.current
    if (!el || typeof IntersectionObserver === 'undefined') return
    const io = new IntersectionObserver(([e]) => (holds.current.visible = e.isIntersecting), {
      threshold: 0.3,
    })
    io.observe(el)
    return () => io.disconnect()
  }, [])

  useEffect(() => {
    if (paused || reduced || count < 2) return
    const timer = window.setInterval(() => {
      const h = holds.current
      if (h.hover || h.focus || !h.visible || document.hidden || Date.now() < h.touchUntil) return
      const g = geometry()
      if (!g || g.max <= 4) return
      const atEnd = g.pos >= g.max - 4
      if (atEnd) return scrollToIndex(0)
      const next = g.starts.findIndex((s) => s > g.pos + 4)
      scrollToIndex(next === -1 ? 0 : next)
    }, intervalMs)
    return () => window.clearInterval(timer)
  }, [paused, reduced, count, intervalMs, geometry, scrollToIndex])

  return (
    <>
      <div
        ref={ref}
        className={className}
        onMouseEnter={() => (holds.current.hover = true)}
        onMouseLeave={() => (holds.current.hover = false)}
        onFocus={() => (holds.current.focus = true)}
        onBlur={() => (holds.current.focus = false)}
        onPointerDown={() => (holds.current.touchUntil = Date.now() + 10_000)}
        onWheel={() => (holds.current.touchUntil = Date.now() + 10_000)}
      >
        {children}
      </div>
      {count > 1 && (
        <div className="autoscroll-controls">
          {Array.from({ length: count }, (_, i) => (
            <button
              key={i}
              type="button"
              className="autoscroll-dot"
              aria-label={fill(labels.goTo, i + 1)}
              aria-current={i === active ? 'true' : undefined}
              onClick={() => {
                holds.current.touchUntil = Date.now() + 10_000
                scrollToIndex(i)
              }}
            />
          ))}
          {!reduced && (
            <button
              type="button"
              className="autoscroll-toggle"
              aria-pressed={paused}
              onClick={() => setPaused((p) => !p)}
            >
              {paused ? `▶ ${labels.play}` : `❚❚ ${labels.pause}`}
            </button>
          )}
        </div>
      )}
    </>
  )
}
