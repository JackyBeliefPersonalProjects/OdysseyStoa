'use server'

import { headers } from 'next/headers'
import { DEFAULT_LOCALE, isLocale } from '@/i18n/config'
import { createTranslator } from '@/i18n/messages'
import { getPayloadClient, getWording } from '@/lib/payload'
import { activePack } from '@/packs'

export type InquiryState = { status: 'idle' | 'success' } | { status: 'error'; message: string }

const str = (fd: FormData, key: string, max: number) => String(fd.get(key) ?? '').trim().slice(0, max)

/** Public inquiry submission. Spam checks live here; extend with captcha/rate limiting as needed. */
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

  try {
    const payload = await getPayloadClient()
    const h = await headers()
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
