'use server'

import { cookies } from 'next/headers'
import { ADULT_COOKIE } from './age-gate-cookie'

/** "I am 18 or older": remember it on this device for a year. Works without JavaScript too. */
export async function confirmAdult() {
  ;(await cookies()).set(ADULT_COOKIE, '1', {
    path: '/',
    maxAge: 60 * 60 * 24 * 365,
    sameSite: 'lax',
  })
}
