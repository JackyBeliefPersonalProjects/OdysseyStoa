import Link from 'next/link'
import type { PageContext } from '@/i18n/server'
import { cardFields } from '@/lib/listing-display'
import { mediaUrl } from '@/lib/payload'
import type { Listing, ListingType } from '@/payload-types'

export function ListingCard({ ctx, listing, listingType }: { ctx: PageContext; listing: Listing; listingType?: ListingType | null }) {
  const img = mediaUrl(listing.coverImage, 'card')
  const facts = cardFields(listing, listingType, ctx.fmt)
  return (
    <article className="card">
      <Link href={ctx.href(`/listings/${listing.slug}`)} className="card-link">
        <div className="card-media">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {img ? <img src={img} alt={listing.title} loading="lazy" /> : <div className="card-placeholder" />}
          {listing.comingSoon ? (
            <span className="badge on-media coming-soon">{ctx.t('listing.comingSoon')}</span>
          ) : (
            listing.soldOut && <span className="badge on-media sold-out">{ctx.t('listing.soldOut')}</span>
          )}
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
