import config from '@payload-config'
import { getPayload } from 'payload'
import { cache } from 'react'
import type { Media, Site } from '@/payload-types'

export const getPayloadClient = () => getPayload({ config })

/** Site settings in a locale (localized fields fall back to the default locale). */
export const getSite = cache(async (locale?: string): Promise<Site> => {
  const payload = await getPayloadClient()
  return payload.findGlobal({ slug: 'site', depth: 1, locale: locale as never })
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
