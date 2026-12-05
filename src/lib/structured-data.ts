import type { PageContext } from '@/i18n/server'
import { activePack } from '@/packs'
import type { Listing, ListingType } from '@/payload-types'
import { attributeValues } from './listing-display'
import { mediaUrl } from './payload'

const DAY_URI: Record<string, string> = {
  Mo: 'https://schema.org/Monday',
  Tu: 'https://schema.org/Tuesday',
  We: 'https://schema.org/Wednesday',
  Th: 'https://schema.org/Thursday',
  Fr: 'https://schema.org/Friday',
  Sa: 'https://schema.org/Saturday',
  Su: 'https://schema.org/Sunday',
}

const abs = (ctx: PageContext, url: string | null) => (url ? new URL(url, ctx.absolute('/')).toString() : undefined)

/** schema.org LocalBusiness (or the pack's subtype) for the homepage: name, address, hours. */
export const localBusinessJsonLd = (ctx: PageContext, opts: { name?: string; path?: string } = {}) => {
  const { site } = ctx
  const b = site.business ?? {}
  const sameAs = (site.contactChannels ?? [])
    .filter((c) => ['instagram', 'facebook', 'tiktok', 'youtube', 'x', 'xiaohongshu'].includes(c.type) && /^https?:/.test(c.value))
    .map((c) => c.value)
  return {
    '@context': 'https://schema.org',
    '@type': activePack.schemaOrg?.business ?? 'LocalBusiness',
    name: opts.name ?? site.name,
    description: site.metaDescription || site.tagline || undefined,
    url: ctx.absolute(opts.path ?? '/'),
    logo: abs(ctx, mediaUrl(site.logo)),
    image: abs(ctx, mediaUrl(site.ogImage)),
    telephone: site.phone || undefined,
    email: site.email || undefined,
    priceRange: b.priceRange || undefined,
    address: b.streetAddress
      ? {
          '@type': 'PostalAddress',
          streetAddress: b.streetAddress,
          addressLocality: b.locality || undefined,
          addressRegion: b.region || undefined,
          postalCode: b.postalCode || undefined,
          addressCountry: b.country || undefined,
        }
      : undefined,
    geo:
      typeof b.latitude === 'number' && typeof b.longitude === 'number'
        ? { '@type': 'GeoCoordinates', latitude: b.latitude, longitude: b.longitude }
        : undefined,
    areaServed: b.serviceArea || undefined,
    openingHoursSpecification: b.openingHours?.length
      ? b.openingHours.map((h) => ({
          '@type': 'OpeningHoursSpecification',
          dayOfWeek: (h.days ?? []).map((d) => DAY_URI[d]),
          opens: h.opens,
          closes: h.closes,
        }))
      : undefined,
    sameAs: sameAs.length ? sameAs : undefined,
    inLanguage: ctx.siteLocales.locales,
  }
}

/** schema.org for a listing: type per pack and listing type (default Product), with a price offer when known. */
export const listingJsonLd = (ctx: PageContext, listing: Listing, listingType: ListingType | null) => {
  const type = (listingType?.slug && activePack.schemaOrg?.listing?.[listingType.slug]) || 'Product'
  const values = attributeValues(listing)
  const price = typeof values.price === 'number' ? values.price : undefined
  const image = abs(ctx, mediaUrl(listing.coverImage, 'hero'))
  return {
    '@context': 'https://schema.org',
    '@type': type,
    name: listing.title,
    description: listing.summary ?? undefined,
    image: image ? [image] : undefined,
    url: ctx.absolute(`/listings/${listing.slug}`),
    inLanguage: ctx.locale,
    offers:
      price !== undefined
        ? {
            '@type': 'Offer',
            price,
            priceCurrency: 'USD',
            availability: listing.comingSoon
              ? 'https://schema.org/PreOrder'
              : listing.soldOut
                ? 'https://schema.org/OutOfStock'
                : 'https://schema.org/InStock',
          }
        : undefined,
    provider: type === 'Service' ? { '@type': activePack.schemaOrg?.business ?? 'LocalBusiness', name: ctx.site.name } : undefined,
  }
}
