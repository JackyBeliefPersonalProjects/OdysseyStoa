import type { PageContext } from '@/i18n/server'
import { attributeValues } from '@/lib/listing-display'
import type { Listing } from '@/payload-types'

/** "$24.00" in the visitor's language, or null when the listing has no price. */
export const priceOf = (ctx: PageContext, listing: Listing): string | null => {
  const price = attributeValues(listing).price
  if (typeof price !== 'number') return null
  return new Intl.NumberFormat(ctx.fmt.intl, { style: 'currency', currency: 'USD', minimumFractionDigits: price % 1 ? 2 : 0 }).format(price)
}
