import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { InquiryForm } from '@/components/InquiryForm'
import { inquiryLabels } from '@/components/inquiry-labels'
import { RichText } from '@/components/RichText'
import { alternates, getPageContext } from '@/i18n/server'
import { findListingBySlug, isTranslated } from '@/lib/content'
import { displayFields, listingTypeOf } from '@/lib/listing-display'
import { mediaUrl } from '@/lib/payload'
import { listingJsonLd } from '@/lib/structured-data'
import { resolveTheme } from '@/themes'

type Props = { params: Promise<{ locale: string; slug: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, slug } = await params
  const ctx = await getPageContext(locale)
  const listing = await findListingBySlug(slug, ctx.locale)
  if (!listing) return {}
  const og = mediaUrl(listing.meta?.image) || mediaUrl(listing.coverImage, 'card')
  const translated = await isTranslated('listings', listing.id, ctx.locale)
  return {
    title: listing.meta?.title || listing.title,
    description: listing.meta?.description || listing.summary || undefined,
    openGraph: { type: 'article', images: og ? [og] : undefined },
    alternates: alternates(ctx, `/listings/${listing.slug}`),
    ...(translated ? {} : { robots: { index: false } }),
  }
}

export default async function ListingPage({ params }: Props) {
  const { locale, slug } = await params
  const ctx = await getPageContext(locale)
  const listing = await findListingBySlug(slug, ctx.locale)
  if (!listing) notFound()

  const theme = resolveTheme(ctx.site.theme).components
  const listingType = listingTypeOf(listing)
  const facts = displayFields(listing, listingType, undefined, ctx.fmt)
  const email = listing.contactOverride?.email
  const phone = listing.contactOverride?.phone

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(listingJsonLd(ctx, listing, listingType)) }} />
      <theme.ListingDetail
        ctx={ctx}
        listing={listing}
        listingType={listingType}
        facts={facts}
        slots={{
          description: <RichText data={listing.description} />,
          inquiryForm: (
            <InquiryForm listingId={listing.id} heading={ctx.t('detail.interested')} locale={ctx.locale} labels={inquiryLabels(ctx.t)} />
          ),
          contact: (
            <div className="detail-contact">
              <p className="muted small">{ctx.t('detail.orDirect')}</p>
              {(email || phone) && (
                <p className="small">
                  {email && <a href={`mailto:${email}`}>{email}</a>} {phone && <a href={`tel:${phone.replace(/[^\d+]/g, '')}`}>{phone}</a>}
                </p>
              )}
              <theme.ContactButtons ctx={ctx} placement="listing" />
            </div>
          ),
        }}
      />
    </>
  )
}
