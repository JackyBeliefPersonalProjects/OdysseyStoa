import Link from 'next/link'
import type { PageContext } from '@/i18n/server'
import { mediaUrl } from '@/lib/payload'
import type { Listing, ListingType } from '@/payload-types'
import { profileOf } from './profile'

/**
 * Member card: a tall portrait with the name and age over it, then height, ethnicity and the
 * languages they speak. Members who are currently matched stay visible, softened.
 */
export function ListingCard({
  ctx,
  listing,
  listingType,
}: {
  ctx: PageContext
  listing: Listing
  listingType?: ListingType | null
}) {
  const img = mediaUrl(listing.coverImage, 'hero')
  const p = profileOf(ctx, listing, listingType)
  // "Coming soon" wins over "currently matched": a profile cannot be both.
  const upcoming = Boolean(listing.comingSoon)
  const paused = Boolean(listing.soldOut) && !upcoming
  return (
    <article className={`card mm-card${upcoming ? ' is-upcoming' : paused ? ' is-paused' : ''}`}>
      <Link href={ctx.href(`/listings/${listing.slug}`)} className="card-link">
        <div className="mm-card-media">
          {img ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={img} alt={listing.title} loading="lazy" />
          ) : (
            <div className="card-placeholder" />
          )}
          {p.hasVideo && !paused && !upcoming && (
            <span className="mm-badge">{ctx.t('match.hasVideo')}</span>
          )}
          {upcoming && <span className="mm-soon">{ctx.t('listing.comingSoon')}</span>}
          {paused && <span className="mm-paused">{ctx.t('listing.soldOut')}</span>}
          <div className="mm-card-name">
            <h3>{listing.title}</h3>
            {p.age && <span className="mm-age">{p.age}</span>}
          </div>
        </div>
        <div className="mm-card-body">
          {p.line && <p className="mm-line">{p.line}</p>}
          {p.languages.length > 0 && (
            <ul className="mm-chips">
              {p.languages.map((l) => (
                <li key={l}>{l}</li>
              ))}
            </ul>
          )}
        </div>
      </Link>
    </article>
  )
}
