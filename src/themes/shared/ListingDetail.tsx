import { asMedia, mediaUrl } from '@/lib/payload'
import type { ListingDetailProps } from '../types'

export function ListingDetail({ ctx, listing, listingType, facts, slots }: ListingDetailProps) {
  const cover = mediaUrl(listing.coverImage, 'hero')
  const gallery = (listing.gallery ?? []).map(asMedia).filter((m) => m !== null)
  return (
    <article className="section container listing-detail">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {cover && <img className="detail-cover" src={cover} alt={listing.title} />}
      <div className="detail-grid">
        <div>
          {listingType && <p className="eyebrow">{listingType.title}</p>}
          <h1>{listing.title}</h1>
          {listing.comingSoon ? (
            <p className="badge coming-soon">{ctx.t('listing.comingSoon')}</p>
          ) : (
            listing.soldOut && <p className="badge sold-out">{ctx.t('listing.soldOut')}</p>
          )}
          {listing.summary && <p className="lead">{listing.summary}</p>}
          {!!facts.length && (
            <dl className="spec">
              {facts.map((f) => (
                <div key={f.name}>
                  <dt>{f.label}</dt>
                  <dd>{f.value}</dd>
                </div>
              ))}
            </dl>
          )}
          {slots.description}
          {!!gallery.length && (
            <div className="gallery">
              {gallery.map((m) => (
                // eslint-disable-next-line @next/next/no-img-element
                <img key={m.id} src={m.sizes?.card?.url || m.url || ''} alt={m.alt ?? ''} loading="lazy" />
              ))}
            </div>
          )}
        </div>
        <aside className="contact-box">
          {slots.inquiryForm}
          {slots.contact}
        </aside>
      </div>
    </article>
  )
}
