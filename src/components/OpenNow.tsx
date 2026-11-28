'use client'

import { dayName, openStatus, timeLabel, type HoursRow } from '@/lib/opening-hours'
import { useMinuteClock } from './useMinuteClock'

export interface OpenNowLabels {
  openNow: string
  closedNow: string
  /** "until {time}" */
  closesAt: string
  /** "opens {day} {time}" */
  opensAt: string
  today: string
}

const fill = (s: string, vars: Record<string, string>) => s.replace(/\{(\w+)\}/g, (_, k) => vars[k] ?? '')

/** "Open now · until 6:00 PM" or "Closed now · opens Mon 7:00 AM", in the business's time zone. */
export function OpenNow({ hours, timeZone, intl, labels }: { hours: HoursRow[]; timeZone: string; intl: string; labels: OpenNowLabels }) {
  const clock = useMinuteClock()
  if (clock === null) return null
  const status = openStatus(hours, timeZone, new Date(clock * 60_000))
  if (!status) return null
  if (status.open) {
    return (
      <p className="open-now is-open">
        <span className="open-dot" aria-hidden /> <strong>{labels.openNow}</strong> · {fill(labels.closesAt, { time: timeLabel(status.closes, intl) })}
      </p>
    )
  }
  const next = status.next
  return (
    <p className="open-now is-closed">
      <span className="open-dot" aria-hidden /> <strong>{labels.closedNow}</strong>
      {next && (
        <>
          {' · '}
          {fill(labels.opensAt, {
            day: next.daysAhead === 0 ? labels.today : dayName(next.day, intl),
            time: timeLabel(next.opens, intl),
          })}
        </>
      )}
    </p>
  )
}
