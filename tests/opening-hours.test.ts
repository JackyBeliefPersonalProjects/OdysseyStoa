import { describe, expect, it } from 'vitest'
import { builtinListingFieldTypes } from '@/listing-fields/builtin'
import { dayName, openStatus, remaining, timeLabel, weekRows } from '@/lib/opening-hours'

const NY = 'America/New_York'
const hours = [
  { days: ['Mo', 'Tu', 'We', 'Th', 'Fr'], opens: '07:00', closes: '18:00' },
  { days: ['Sa'], opens: '20:00', closes: '02:00' }, // late night, past midnight
]
// 2026-11-30 is a Monday. New York is UTC-5 in winter.
const at = (iso: string) => new Date(iso)

describe('openStatus', () => {
  it('is open during hours, with the closing time', () => {
    expect(openStatus(hours, NY, at('2026-11-30T15:00:00Z'))).toEqual({ open: true, closes: '18:00' }) // Mon 10:00
  })

  it('is closed before opening, and says when it opens today', () => {
    expect(openStatus(hours, NY, at('2026-11-30T11:00:00Z'))).toEqual({ open: false, next: { day: 'Mo', opens: '07:00', daysAhead: 0 } })
  })

  it('finds the next opening day after closing on Friday', () => {
    expect(openStatus(hours, NY, at('2026-12-05T00:00:00Z'))).toEqual({ open: false, next: { day: 'Sa', opens: '20:00', daysAhead: 1 } }) // Fri 19:00
  })

  it('stays open past midnight', () => {
    expect(openStatus(hours, NY, at('2026-12-06T06:30:00Z'))).toEqual({ open: true, closes: '02:00' }) // Sun 01:30
  })

  it('has no status without hours', () => {
    expect(openStatus([], NY)).toBeNull()
  })
})

describe('display helpers', () => {
  it('lists days that have hours, Monday first, in the visitor language', () => {
    const rows = weekRows(hours, 'en-US')
    expect(rows.map((r) => r.day)).toEqual(['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'])
    expect(rows[0].ranges).toEqual(['7:00 AM–6:00 PM'])
    expect(dayName('Mo', 'es')).toMatch(/lun/i)
    expect(timeLabel('18:00', 'zh-Hant-TW')).toContain('6:00')
  })

  it('counts down in days and hours, then hours and minutes', () => {
    const now = at('2026-11-30T00:00:00Z')
    expect(remaining(at('2026-12-02T04:30:00Z'), now)).toEqual({ d: 2, h: 4 })
    expect(remaining(at('2026-11-30T03:12:00Z'), now)).toEqual({ h: 3, m: 12 })
    expect(remaining(at('2026-11-29T00:00:00Z'), now)).toBeNull()
  })
})

describe('number fields with a currency unit', () => {
  const number = builtinListingFieldTypes.find((f) => f.type === 'number')!
  const t = (k: string) => k
  it('formats USD as money in the visitor language', () => {
    expect(number.format(24, { name: 'price', label: 'Price', type: 'number', unit: 'USD' }, { intl: 'en-US', t })).toBe('$24.00')
    expect(number.format(3, { name: 'w', label: 'W', type: 'number', unit: 'kg' }, { intl: 'en-US', t })).toBe('3 kg')
  })
})
