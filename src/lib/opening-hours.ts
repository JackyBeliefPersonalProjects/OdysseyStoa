/**
 * Opening hours helpers: "open now" status in the business's time zone and per-day rows for
 * display. Pure functions so they run the same on the server, in the browser and in tests.
 */

export const DAY_CODES = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'] as const
export type DayCode = (typeof DAY_CODES)[number]

export interface HoursRow {
  days?: string[] | null
  opens: string
  closes: string
}

export type OpenStatus =
  | { open: true; closes: string }
  | { open: false; next: { day: DayCode; opens: string; daysAhead: number } | null }

const toMin = (hhmm: string) => {
  const [h, m] = hhmm.split(':').map(Number)
  return h * 60 + (m || 0)
}

/** Weekday (Mo…Su) and minutes since midnight of `now` in `timeZone`. */
export const localTime = (now: Date, timeZone: string): { day: DayCode; minutes: number } => {
  let parts: Intl.DateTimeFormatPart[]
  try {
    parts = new Intl.DateTimeFormat('en-US', { timeZone, weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(now)
  } catch {
    parts = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(now)
  }
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? ''
  const day = (get('weekday').slice(0, 2) as DayCode) || 'Mo'
  return { day, minutes: (Number(get('hour')) % 24) * 60 + Number(get('minute')) }
}

/** Intervals for one weekday; a closing time at or before the opening time runs past midnight. */
const intervalsOn = (rows: HoursRow[], day: DayCode) =>
  rows
    .filter((r) => r.days?.includes(day) && r.opens && r.closes)
    .map((r) => {
      const start = toMin(r.opens)
      let end = toMin(r.closes)
      if (end <= start) end += 24 * 60
      return { start, end, opens: r.opens, closes: r.closes }
    })
    .sort((a, b) => a.start - b.start)

export const openStatus = (rows: HoursRow[] | null | undefined, timeZone: string, now = new Date()): OpenStatus | null => {
  if (!rows?.length) return null
  const { day, minutes } = localTime(now, timeZone)
  const di = DAY_CODES.indexOf(day)
  const yesterday = DAY_CODES[(di + 6) % 7]

  for (const iv of intervalsOn(rows, day)) if (minutes >= iv.start && minutes < iv.end) return { open: true, closes: iv.closes }
  for (const iv of intervalsOn(rows, yesterday)) if (iv.end > 24 * 60 && minutes < iv.end - 24 * 60) return { open: true, closes: iv.closes }

  for (let ahead = 0; ahead < 7; ahead++) {
    const d = DAY_CODES[(di + ahead) % 7]
    const next = intervalsOn(rows, d).find((iv) => ahead > 0 || iv.start > minutes)
    if (next) return { open: false, next: { day: d, opens: next.opens, daysAhead: ahead } }
  }
  return { open: false, next: null }
}

/** One row per weekday (Monday first) with its time ranges; days without hours are left out. */
export const weekRows = (rows: HoursRow[] | null | undefined, intl?: string): { day: DayCode; ranges: string[] }[] =>
  DAY_CODES.flatMap((day) => {
    const t = (hhmm: string) => (intl ? timeLabel(hhmm, intl) : hhmm)
    const ranges = intervalsOn(rows ?? [], day).map((iv) => `${t(iv.opens)}–${t(iv.closes)}`)
    return ranges.length ? [{ day, ranges }] : []
  })

/** Localized weekday name; 2024-01-01 was a Monday. */
export const dayName = (day: DayCode, intl: string, width: 'short' | 'long' = 'short') =>
  new Intl.DateTimeFormat(intl, { weekday: width, timeZone: 'UTC' }).format(new Date(Date.UTC(2024, 0, 1 + DAY_CODES.indexOf(day))))

/** "7:00 AM" / "07:00" style time in the visitor's language. */
export const timeLabel = (hhmm: string, intl: string) => {
  const [h, m] = hhmm.split(':').map(Number)
  return new Intl.DateTimeFormat(intl, { hour: 'numeric', minute: '2-digit', timeZone: 'UTC' }).format(new Date(Date.UTC(2024, 0, 1, h % 24, m || 0)))
}

/** Coarse remaining time, e.g. { d: 2, h: 4 } or { h: 3, m: 12 }. */
export const remaining = (until: Date, now = new Date()): { d?: number; h: number; m?: number } | null => {
  const ms = until.getTime() - now.getTime()
  if (ms <= 0) return null
  const total = Math.floor(ms / 60000)
  const d = Math.floor(total / 1440)
  const h = Math.floor((total % 1440) / 60)
  const m = total % 60
  return d > 0 ? { d, h } : { h, m }
}
