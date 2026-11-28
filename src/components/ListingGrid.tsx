import type { Where } from 'payload'
import { getPayloadClient } from '@/lib/payload'
import { listingTypeOf } from '@/lib/listing-display'
import { resolveTheme } from '@/themes'
import type { Listing } from '@/payload-types'

export async function fetchListings(where: Where, limit = 12, page = 1) {
  const payload = await getPayloadClient()
  return payload.find({
    collection: 'listings',
    where: { and: [{ _status: { equals: 'published' } }, where] },
    limit,
    page,
    depth: 1,
    sort: ['-featured', '-updatedAt'],
    overrideAccess: false,
  })
}

export function ListingCards({ listings, themeId }: { listings: Listing[]; themeId?: string | null }) {
  const { ListingCard } = resolveTheme(themeId).components
  if (!listings.length) return <p className="muted">Nothing to show yet.</p>
  return (
    <div className="grid">
      {listings.map((l) => (
        <ListingCard key={l.id} listing={l} listingType={listingTypeOf(l)} />
      ))}
    </div>
  )
}
