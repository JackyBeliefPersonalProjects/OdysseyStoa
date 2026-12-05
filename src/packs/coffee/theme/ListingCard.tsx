import Link from 'next/link'
import type { PageContext } from '@/i18n/server'
import { attributeValues, cardFields } from '@/lib/listing-display'
import { mediaUrl } from '@/lib/payload'
import type { Listing, ListingType } from '@/payload-types'
import { priceOf } from './price'
import { RoastMeter } from './RoastMeter'

const SPECIAL = new Set(['price', 'roast', 'notes'])

/**
 * Product card: big photo, serif title with the price beside it, a roast meter for beans and
 * tasting notes as chips. Sold-out items stay visible but greyed out.
 */
export function ListingCard({ ctx, listing, listingType }: { ctx: PageContext; listing: Listing; listingType?: ListingType | null }) {
  const img = mediaUrl(listing.coverImage, 'card')
  const facts = cardFields(listing, listingType, ctx.fmt)
  const values = attributeValues(listing)
  const price = priceOf(ctx, listing)
  const defs = listingType?.fields ?? []
  const notesDef = defs.find((f) => f.name === 'notes')
  const notes = Array.isArray(values.notes)
    ? values.notes.map((v) => notesDef?.options?.find((o) => o.value === v)?.label ?? String(v))
    : []
  const roastDef = defs.find((f) => f.name === 'roast')
  const rest = facts.filter((f) => !SPECIAL.has(f.name))
  return (
    <article className={`card rst-card${listing.soldOut ? ' is-sold-out' : ''}`}>
      <Link href={ctx.href(`/listings/${listing.slug}`)} className="card-link">
        <div className="card-media">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {img ? <img src={img} alt={listing.title} loading="lazy" /> : <div className="card-placeholder" />}
          {listing.comingSoon ? (
            <span className="rst-stamp">{ctx.t('listing.comingSoon')}</span>
          ) : (
            listing.soldOut && <span className="rst-stamp">{ctx.t('listing.soldOut')}</span>
          )}
        </div>
        <div className="card-body">
          <div className="rst-card-title">
            <h3>{listing.title}</h3>
            {price && <span className="rst-price">{price}</span>}
          </div>
          {rest.length > 0 && <p className="rst-meta">{rest.map((f) => f.value).join(' · ')}</p>}
          {roastDef?.showInCard && typeof values.roast === 'string' && (
            <RoastMeter value={values.roast} options={(roastDef.options ?? []).map((o) => ({ value: o.value, label: o.label }))} label={roastDef.label} />
          )}
          {notesDef?.showInCard && notes.length > 0 && (
            <ul className="rst-chips" aria-label={notesDef.label}>
              {notes.map((n) => (
                <li key={n}>{n}</li>
              ))}
            </ul>
          )}
        </div>
      </Link>
    </article>
  )
}
