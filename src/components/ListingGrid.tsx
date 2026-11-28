import type { PageContext } from '@/i18n/server'
import { listingTypeOf } from '@/lib/listing-display'
import type { Listing } from '@/payload-types'
import { resolveTheme } from '@/themes'

export function ListingCards({ ctx, listings }: { ctx: PageContext; listings: Listing[] }) {
  const { ListingCard } = resolveTheme(ctx.site.theme).components
  if (!listings.length) return <p className="muted">{ctx.t('listings.empty')}</p>
  return (
    <div className="grid">
      {listings.map((l) => (
        <ListingCard key={l.id} ctx={ctx} listing={l} listingType={listingTypeOf(l)} />
      ))}
    </div>
  )
}
