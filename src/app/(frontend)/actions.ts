'use server'

import { headers } from 'next/headers'
import { DEFAULT_LOCALE, isLocale } from '@/i18n/config'
import { createTranslator } from '@/i18n/messages'
import { getPayloadClient, getWording } from '@/lib/payload'
import { clientIp, createRateLimiter } from '@/lib/rate-limit'
import { verifyTurnstile } from '@/lib/turnstile'
import { activePack } from '@/packs'

export type InquiryState = { status: 'idle' | 'success' } | { status: 'error'; message: string }

const str = (fd: FormData, key: string, max: number) => String(fd.get(key) ?? '').trim().slice(0, max)

// At most INQUIRY_RATE_LIMIT messages (default 5) per visitor IP every 10 minutes.
const allowInquiry = createRateLimiter({
  limit: Math.max(1, Number(process.env.INQUIRY_RATE_LIMIT ?? 5) || 5),
  windowMs: 10 * 60 * 1000,
})

/**
 * Public inquiry submission. Spam checks, cheapest first: honeypot and timing, field validation,
 * a per-IP rate limit, then Cloudflare Turnstile when it is configured.
 */
export async function submitInquiry(_prev: InquiryState, fd: FormData): Promise<InquiryState> {
  // Honeypot filled, or submitted faster than a human could type: pretend success, store nothing.
  const startedAt = Number(fd.get('startedAt') ?? 0)
  if (str(fd, 'company_website', 200) || (startedAt && Date.now() - startedAt < 2000)) {
    return { status: 'success' }
  }

  const name = str(fd, 'name', 120)
  const email = str(fd, 'email', 200)
  const phone = str(fd, 'phone', 40)
  const message = str(fd, 'message', 5000)
  const listing = Number(fd.get('listing')) || undefined
  const rawLocale = str(fd, 'locale', 16)
  const locale = isLocale(rawLocale) ? rawLocale : DEFAULT_LOCALE
  const t = createTranslator(locale, activePack.messages, (await getWording())[locale])

  if (!name || !message || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return { status: 'error', message: t('inquiry.invalid') }
  }

  const h = await headers()
  const ip = clientIp(h)
  if (!allowInquiry(ip)) {
    return { status: 'error', message: t('inquiry.tooMany') }
  }
  if (!(await verifyTurnstile(str(fd, 'cf-turnstile-response', 4096), ip))) {
    return { status: 'error', message: t('inquiry.verify') }
  }

  try {
    const payload = await getPayloadClient()
    await payload.create({
      collection: 'inquiries',
      data: { name, email, phone: phone || undefined, message, listing, locale, sourceUrl: h.get('referer') ?? undefined },
      overrideAccess: true,
    })
    return { status: 'success' }
  } catch (err) {
    console.error('[odysseystoa] inquiry failed', err)
    return { status: 'error', message: t('inquiry.failed') }
  }
}
