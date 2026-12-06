import { withoutBlanks } from '@/lib/blank'
import config from '@payload-config'
import { getPayload } from 'payload'
import { cache } from 'react'
import type { WordingOverrides } from '@/i18n/wording'
import type { Media, Site } from '@/payload-types'

export const getPayloadClient = () => getPayload({ config })

/** Site settings in a locale (localized fields fall back to the default locale). */
export const getSite = cache(async (locale?: string): Promise<Site> => {
  const payload = await getPayloadClient()
  return withoutBlanks(await payload.findGlobal({ slug: 'site', depth: 1, locale: locale as never }))
})

/** The site's own rewording of fixed front-end text (admin → Site wording), per language. */
export const getWording = cache(async (): Promise<WordingOverrides> => {
  const payload = await getPayloadClient()
  const doc = await payload.findGlobal({ slug: 'wording', depth: 0 })
  return (doc?.texts ?? {}) as WordingOverrides
})

export const siteUrl = (site?: Pick<Site, 'siteUrl'> | null) =>
  (site?.siteUrl || process.env.PUBLIC_URL || 'http://localhost:3000').replace(/\/$/, '')

/** Narrow a populated upload field to a Media doc (unpopulated ids return null). */
export const asMedia = (value: unknown): Media | null =>
  value && typeof value === 'object' && 'url' in value ? (value as Media) : null

export const mediaUrl = (value: unknown, size?: 'thumbnail' | 'card' | 'hero'): string | null => {
  const m = asMedia(value)
  if (!m) return null
  return (size && m.sizes?.[size]?.url) || m.url || null
}
