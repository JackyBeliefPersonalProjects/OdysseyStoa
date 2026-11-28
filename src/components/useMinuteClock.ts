'use client'

import { useSyncExternalStore } from 'react'

const subscribe = (cb: () => void) => {
  const id = setInterval(cb, 30_000)
  return () => clearInterval(id)
}
const minute = () => Math.floor(Date.now() / 60_000)

/**
 * The current minute (epoch minutes), or null while rendering on the server. Time-dependent text
 * ("Open now", countdowns) renders only in the browser, so cached pages never show stale times.
 */
export const useMinuteClock = (): number | null => useSyncExternalStore(subscribe, minute, () => null)
