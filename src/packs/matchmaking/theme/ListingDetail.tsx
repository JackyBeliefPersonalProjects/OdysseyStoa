import { asMedia, mediaUrl } from '@/lib/payload'
import type { ListingDetailProps } from '@/themes/types'
import { profileOf } from './profile'

/** Age sits in the title; consent is a record for the admin and never shown to visitors. */
const HIDDEN = new Set(['age', 'consent'])

/**
 * Member profile: a tall portrait and an optional video on the left; name and age, about me, the profile facts, a
 * safety note and the "request an introduction" form on the right. Stacks on phones.
 */
export function ListingDetail({ ctx, listing, listingType, facts, slots }: ListingDetailProps) {
  const cover = mediaUrl(listing.coverImage, 'hero')
  const gallery = (listing.gallery ?? []).map(asMedia).filter((m) => m !== null)
  const p = profileOf(ctx, listing, listingType)
  const video = asMedia(listing.video)
  const rows = facts.filter((f) => !HIDDEN.has(f.name))
  return (
    <article className="section container mm-detail">
      <div className="mm-detail-photo">
        <div className="mm-detail-frame">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {cover ? <img src={cover} alt={listing.title} /> : <div className="card-placeholder" />}
        </div>
        {video?.url && (
          <video
            className="mm-video"
            controls
            preload="metadata"
            playsInline
            src={video.url}
            aria-label={ctx.t('match.video', { name: listing.title })}
          />
        )}
        {!!gallery.length && (
          <div className="mm-detail-gallery">
            {gallery.map((m) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img key={m.id} src={m.sizes?.card?.url || m.url || ''} alt={m.alt ?? ''} loading="lazy" />
            ))}
          </div>
        )}
      </div>
      <div className="mm-detail-main">
        {listingType && <p className="mm-eyebrow">{listingType.title}</p>}
        <h1>
          {listing.title}
          {p.age && <span className="mm-age">{p.age}</span>}
        </h1>
        {p.line && <p className="mm-line">{p.line}</p>}
        {listing.soldOut && <p className="mm-paused is-inline">{ctx.t('listing.soldOut')}</p>}
        {listing.summary && <p className="lead">{listing.summary}</p>}
        <h2 className="mm-subhead">{ctx.t('match.about')}</h2>
        <div className="mm-about">{slots.description}</div>
        {!!rows.length && (
          <>
            <h2 className="mm-subhead">{ctx.t('match.profile')}</h2>
            <dl className="spec mm-spec">
              {rows.map((f) => (
                <div key={f.name}>
                  <dt>{f.label}</dt>
                  <dd>{f.value}</dd>
                </div>
              ))}
            </dl>
          </>
        )}
        <p className="mm-safety">{ctx.t('match.safety')}</p>
        <aside className="contact-box mm-contact">
          {slots.inquiryForm}
          {slots.contact}
        </aside>
      </div>
    </article>
  )
}
