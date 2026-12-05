import { asMedia, mediaUrl } from '@/lib/payload'
import type { ListingDetailProps } from '@/themes/types'
import { MemberMedia, type MemberMediaItem } from './MemberMedia'
import { profileOf } from './profile'

/** Age sits in the title; consent is a record for the admin and never shown to visitors. */
const HIDDEN = new Set(['age', 'consent'])

/**
 * Member profile: a photo and short-video viewer on the left; name and age, about me, the profile facts, a
 * safety note and the "request an introduction" form on the right. Stacks on phones.
 */
export function ListingDetail({ ctx, listing, listingType, facts, slots }: ListingDetailProps) {
  const cover = mediaUrl(listing.coverImage, 'hero')
  const p = profileOf(ctx, listing, listingType)
  const video = asMedia(listing.video)
  // Cover first, then the short video, then the other photos (the cover is not repeated).
  const photos = [listing.coverImage, ...(listing.gallery ?? [])]
    .map(asMedia)
    .filter((m): m is NonNullable<typeof m> => m !== null && !m.mimeType?.startsWith('video/'))
    .filter((m, i, all) => all.findIndex((x) => x.id === m.id) === i)
  const photoItems: MemberMediaItem[] = photos.map((m) => ({
    kind: 'photo',
    id: `p-${m.id}`,
    src: m.sizes?.hero?.url || m.url || '',
    thumb: m.sizes?.thumbnail?.url || m.url || '',
    alt: m.alt ?? '',
  }))
  const videoItem: MemberMediaItem[] = video?.url
    ? [{ kind: 'video', id: `v-${video.id}`, src: video.url, poster: cover ?? undefined, label: ctx.t('match.video', { name: listing.title }) }]
    : []
  const items = [...photoItems.slice(0, 1), ...videoItem, ...photoItems.slice(1)]
  const upcoming = Boolean(listing.comingSoon)
  const rows = facts.filter((f) => !HIDDEN.has(f.name) && !f.group)
  // Specs fields ("More about me") get their own heading and a name | value list, like in the admin.
  const specGroups = facts
    .filter((f) => f.group && !HIDDEN.has(f.group.name))
    .reduce<{ name: string; label: string; rows: typeof facts }[]>((groups, f) => {
      const g = groups.find((x) => x.name === f.group!.name)
      if (g) g.rows.push(f)
      else groups.push({ ...f.group!, rows: [f] })
      return groups
    }, [])
  return (
    <article className="section container mm-detail">
      <div className="mm-detail-photo">
        <MemberMedia
          items={items}
          name={listing.title}
          labels={{ prev: ctx.t('match.prev'), next: ctx.t('match.next') }}
        />
      </div>
      <div className="mm-detail-main">
        {listingType && <p className="mm-eyebrow">{listingType.title}</p>}
        <h1>
          {listing.title}
          {p.age && <span className="mm-age">{p.age}</span>}
        </h1>
        {p.line && <p className="mm-line">{p.line}</p>}
        {upcoming && <p className="mm-soon is-inline">{ctx.t('listing.comingSoon')}</p>}
        {listing.soldOut && !upcoming && <p className="mm-paused is-inline">{ctx.t('listing.soldOut')}</p>}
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
        {specGroups.map((g) => (
          <section key={g.name}>
            <h2 className="mm-subhead">{g.label}</h2>
            <dl className="mm-pairs">
              {g.rows.map((f) => (
                <div key={f.name}>
                  <dt>{f.label}</dt>
                  <dd>{f.value}</dd>
                </div>
              ))}
            </dl>
          </section>
        ))}
        <p className="mm-safety">{ctx.t('match.safety')}</p>
        <aside className="contact-box mm-contact">
          {slots.inquiryForm}
          {slots.contact}
        </aside>
      </div>
    </article>
  )
}
