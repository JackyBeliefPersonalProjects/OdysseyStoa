'use client'

import { remaining } from '@/lib/opening-hours'
import { useMinuteClock } from './useMinuteClock'

export interface CountdownLabels {
  /** "Ends in {time}" */
  endsIn: string
  ended: string
  d: string
  h: string
  m: string
}

const fill = (s: string, vars: Record<string, string | number>) => s.replace(/\{(\w+)\}/g, (_, k) => String(vars[k] ?? ''))

/** "Ends in 2d 4h" for limited offers; updates every minute in the browser. */
export function Countdown({ until, labels, className }: { until: string; labels: CountdownLabels; className?: string }) {
  const clock = useMinuteClock()
  if (clock === null) return null
  const left = remaining(new Date(until), new Date(clock * 60_000))
  const text = !left
    ? labels.ended
    : fill(labels.endsIn, {
        time: [
          left.d ? fill(labels.d, { n: left.d }) : null,
          fill(labels.h, { n: left.h }),
          left.m !== undefined ? fill(labels.m, { n: left.m }) : null,
        ]
          .filter(Boolean)
          .join(' '),
      })
  return (
    <span className={`countdown${className ? ` ${className}` : ''}`} role="timer">
      {text}
    </span>
  )
}
