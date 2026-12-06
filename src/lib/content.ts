import { withoutBlanks } from '@/lib/blank'
import { draftMode } from 'next/headers'
import type { CollectionSlug, Where } from 'payload'
import { cache } from 'react'
import { DEFAULT_LOCALE, type Locale } from '@/i18n/config'
import type { Branch, Listing, Media, TeamMember } from '@/payload-types'
import { availableAt } from './branches'
import { asMedia, getPayloadClient } from './payload'

/** Listings shown at a branch: not limited to branches, or limited to include this one. */
export const branchWhere = (branch?: Branch | null): Where =>
  branch ? { or: [{ branches: { exists: false } }, { branches: { in: [branch.id] } }] } : {}

/** Published listings in a locale, featured first, limited to what the branch carries. */
export async function fetchListings(where: Where, opts: { locale: Locale; limit?: number; page?: number; branch?: Branch | null }) {
  const payload = await getPayloadClient()
  return payload.find({
    collection: 'listings',
    where: { and: [{ _status: { equals: 'published' } }, branchWhere(opts.branch), where] },
    limit: opts.limit ?? 12,
    page: opts.page ?? 1,
    depth: 1,
    locale: opts.locale,
    sort: ['-featured', '-updatedAt'],
    overrideAccess: false,
  })
}

export const findListingBySlug = cache(async (slug: string, locale: Locale) => {
  const payload = await getPayloadClient()
  const { isEnabled: draft } = await draftMode()
  const { docs } = await payload.find({
    collection: 'listings',
    where: { slug: { equals: slug } },
    limit: 1,
    depth: 2,
    locale,
    draft,
    overrideAccess: draft,
  })
  return docs[0] ?? null
})

export const findPageBySlug = cache(async (slug: string, locale: Locale) => {
  const payload = await getPayloadClient()
  const { isEnabled: draft } = await draftMode()
  const { docs } = await payload.find({
    collection: 'pages',
    where: { slug: { equals: slug } },
    limit: 1,
    depth: 2,
    locale,
    draft,
    overrideAccess: draft,
  })
  return docs[0] ?? null
})

/**
 * Whether a document has its own title in a locale (rather than falling back to the default
 * language). Untranslated pages are served, but marked noindex and left out of the sitemap.
 */
export const isTranslated = cache(async (collection: CollectionSlug, id: number | string, locale: Locale) => {
  if (locale === DEFAULT_LOCALE) return true
  const payload = await getPayloadClient()
  const doc = (await payload.findByID({
    collection,
    id,
    depth: 0,
    locale,
    fallbackLocale: false,
    select: { title: true },
    overrideAccess: true,
    disableErrors: true,
  })) as { title?: string | null } | null
  return Boolean(doc?.title)
})

/** One entry of the headline area, normalised from a Spotlight or a featured listing. */
export interface SpotlightItem {
  key: string
  heading: string
  text?: string | null
  badge?: string | null
  image?: Media | null
  /** Internal path (not yet localized) or external URL. */
  href?: string | null
  linkLabel?: string | null
  listing?: Listing | null
  /** When the offer ends (themes can show a countdown). */
  endsAt?: string | null
}

const listingItem = (l: Listing, extra: Partial<SpotlightItem> = {}): SpotlightItem => ({
  key: `listing-${l.id}`,
  heading: l.title,
  text: l.summary,
  image: asMedia(l.coverImage),
  href: `/listings/${l.slug}`,
  listing: l,
  ...extra,
})

/** Active, in-schedule spotlight entries, optionally topped up with featured listings. */
export async function getSpotlightItems(opts: { locale: Locale; limit: number; fillWithFeatured?: boolean; branch?: Branch | null }): Promise<SpotlightItem[]> {
  const payload = await getPayloadClient()
  const now = new Date().toISOString()
  const { docs } = await payload.find({
    collection: 'spotlights',
    where: {
      and: [
        { active: { equals: true } },
        { or: [{ startsAt: { exists: false } }, { startsAt: { less_than_equal: now } }] },
        { or: [{ endsAt: { exists: false } }, { endsAt: { greater_than: now } }] },
      ],
    },
    sort: ['_order', 'order', '-updatedAt'],
    // Filtered by branch below, so fetch a few more than needed.
    limit: opts.branch ? opts.limit * 4 : opts.limit,
    depth: 2,
    locale: opts.locale,
    overrideAccess: false,
  })

  const items: SpotlightItem[] = docs.map(withoutBlanks).flatMap((s) => {
    const listing = s.listing && typeof s.listing === 'object' ? s.listing : null
    if (listing && listing._status !== 'published') return []
    if (!availableAt(s.branches, opts.branch ?? null) || (listing && !availableAt(listing.branches, opts.branch ?? null))) return []
    const overrides: Partial<SpotlightItem> = {
      key: `spotlight-${s.id}`,
      badge: s.badge,
      ...(s.heading ? { heading: s.heading } : {}),
      ...(s.text ? { text: s.text } : {}),
      ...(asMedia(s.image) ? { image: asMedia(s.image) } : {}),
      ...(s.linkHref ? { href: s.linkHref } : {}),
      linkLabel: s.linkLabel,
      endsAt: s.endsAt,
    }
    if (listing) return [listingItem(listing, overrides)]
    if (!s.heading) return []
    return [{ heading: s.heading, ...overrides } as SpotlightItem]
  })

  items.splice(opts.limit)
  if (opts.fillWithFeatured && items.length < opts.limit) {
    const taken = new Set(items.map((i) => i.listing?.id).filter(Boolean))
    const { docs: featured } = await fetchListings({ featured: { equals: true } }, { locale: opts.locale, limit: opts.limit, branch: opts.branch })
    for (const l of featured) {
      if (items.length >= opts.limit) break
      if (!taken.has(l.id)) items.push(listingItem(l))
    }
  }
  return items
}

/** Active team members who work at the branch being viewed (or at every branch), in order. */
export async function getTeamMembers(opts: { locale: Locale; limit: number; branch?: Branch | null }): Promise<TeamMember[]> {
  const payload = await getPayloadClient()
  const { docs } = await payload.find({
    collection: 'team-members',
    where: { active: { equals: true } },
    sort: ['_order', 'order', 'createdAt'],
    limit: opts.branch ? opts.limit * 4 : opts.limit,
    depth: 1,
    locale: opts.locale,
    overrideAccess: false,
  })
  return docs.filter((m) => availableAt(m.branches, opts.branch ?? null)).slice(0, opts.limit)
}
