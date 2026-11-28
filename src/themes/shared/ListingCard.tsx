import Link from 'next/link'
import { mediaUrl } from '@/lib/payload'
import { cardFields } from '@/lib/listing-display'
import type { Listing, ListingType } from '@/payload-types'

export function ListingCard({ listing, listingType }: { listing: Listing; listingType?: ListingType | null }) {
  const img = mediaUrl(listing.coverImage, 'card')
  const facts = cardFields(listing, listingType)
  return (
    <article className="card">
      <Link href={`/listings/${listing.slug}`} className="card-link">
        <div className="card-media">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {img ? <img src={img} alt={listing.title} loading="lazy" /> : <div className="card-placeholder" />}
        </div>
        <div className="card-body">
          <h3>{listing.title}</h3>
          {listing.summary && <p className="muted">{listing.summary}</p>}
          {!!facts.length && (
            <ul className="facts">
              {facts.map((f) => (
                <li key={f.name}>
                  <span className="muted">{f.label}</span> {f.value}
                </li>
              ))}
            </ul>
          )}
        </div>
      </Link>
    </article>
  )
}
