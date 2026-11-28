import type { Metadata } from 'next'
import { draftMode } from 'next/headers'
import { notFound } from 'next/navigation'
import { cache } from 'react'
import { InquiryForm } from '@/components/InquiryForm'
import { RichText } from '@/components/RichText'
import { displayFields, listingTypeOf } from '@/lib/listing-display'
import { asMedia, getPayloadClient, getSite, mediaUrl, siteUrl } from '@/lib/payload'

const findListing = cache(async (slug: string) => {
  const payload = await getPayloadClient()
  const { isEnabled: draft } = await draftMode()
  const { docs } = await payload.find({
    collection: 'listings',
    where: { slug: { equals: slug } },
    limit: 1,
    depth: 2,
    draft,
    overrideAccess: draft,
  })
  return docs[0] ?? null
})

type Props = { params: Promise<{ slug: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const listing = await findListing((await params).slug)
  if (!listing) return {}
  const og = mediaUrl(listing.meta?.image) || mediaUrl(listing.coverImage, 'card')
  return {
    title: listing.meta?.title || listing.title,
    description: listing.meta?.description || listing.summary || undefined,
    openGraph: { type: 'article', images: og ? [og] : undefined },
  }
}

export default async function ListingPage({ params }: Props) {
  const { slug } = await params
  const [site, listing] = await Promise.all([getSite(), findListing(slug)])
  if (!listing) notFound()

  const type = listingTypeOf(listing)
  const facts = displayFields(listing, type)
  const cover = mediaUrl(listing.coverImage, 'hero')
  const gallery = (listing.gallery ?? []).map(asMedia).filter(Boolean)
  const email = listing.contactOverride?.email || site.email
  const phone = listing.contactOverride?.phone || site.phone

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: listing.title,
    description: listing.summary ?? undefined,
    image: cover ? [new URL(cover, siteUrl(site)).toString()] : undefined,
    url: `${siteUrl(site)}/listings/${listing.slug}`,
  }

  return (
    <article className="section container listing-detail">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {cover && <img className="detail-cover" src={cover} alt={listing.title} />}
      <div className="detail-grid">
        <div>
          {type && <p className="eyebrow">{type.title}</p>}
          <h1>{listing.title}</h1>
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
          <RichText data={listing.description} />
          {!!gallery.length && (
            <div className="gallery">
              {gallery.map((m) => (
                // eslint-disable-next-line @next/next/no-img-element
                <img key={m!.id} src={m!.sizes?.card?.url || m!.url || ''} alt={m!.alt} loading="lazy" />
              ))}
            </div>
          )}
        </div>
        <aside className="contact-box">
          <InquiryForm listingId={listing.id} heading="Interested? Get in touch" />
          {(email || phone) && (
            <p className="muted small">
              Or reach us directly: {email && <a href={`mailto:${email}`}>{email}</a>} {phone && <a href={`tel:${phone}`}>{phone}</a>}
            </p>
          )}
        </aside>
      </div>
    </article>
  )
}
