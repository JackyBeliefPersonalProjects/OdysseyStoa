import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { ListingCards } from '@/components/ListingGrid'
import { alternates, getPageContext } from '@/i18n/server'
import { LOCATIONS_PATH } from '@/lib/branches-shared'
import { fetchListings, getSpotlightItems } from '@/lib/content'
import { mediaUrl } from '@/lib/payload'
import { localBusinessJsonLd } from '@/lib/structured-data'
import { resolveTheme } from '@/themes'
import type { BlockOf } from '@/themes/types'

type Props = { params: Promise<{ locale: string; slug: string }> }

/** src/proxy.ts makes the branch in the URL the current one, so `ctx` already shows it. */
const load = async (params: Props['params']) => {
  const { locale, slug } = await params
  const ctx = await getPageContext(locale)
  if (!ctx.branch || ctx.branch.slug !== decodeURIComponent(slug)) notFound()
  return { ctx, branch: ctx.branch }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { ctx, branch } = await load(params)
  const og = mediaUrl(branch.heroImage, 'hero')
  return {
    title: `${branch.title}`,
    description: branch.intro || ctx.site.tagline || undefined,
    openGraph: og ? { images: [og] } : undefined,
    alternates: alternates(ctx, `${LOCATIONS_PATH}/${branch.slug}`),
  }
}

/** One location: its welcome, headline picks, what it carries, address and hours. */
export default async function LocationPage({ params }: Props) {
  const { ctx, branch } = await load(params)
  const theme = resolveTheme(ctx.site.theme).components
  const [spotlight, listings] = await Promise.all([
    getSpotlightItems({ locale: ctx.locale, limit: 4, branch }),
    fetchListings({}, { locale: ctx.locale, limit: 8, branch }),
  ])
  const hero = {
    blockType: 'hero',
    heading: branch.headline || branch.title,
    subheading: branch.intro,
    image: branch.heroImage,
    ctaLabel: ctx.t('branch.shopHere'),
    ctaHref: '/listings',
  } as BlockOf<'hero'>
  const jsonLd = localBusinessJsonLd(ctx, { name: `${ctx.site.name} – ${branch.title}`, path: `${LOCATIONS_PATH}/${branch.slug}` })
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }} />
      <theme.Hero ctx={ctx} block={hero} />
      <theme.Spotlight ctx={ctx} items={spotlight} variant="theme" />
      <section className="section container">
        <ListingCards ctx={ctx} listings={listings.docs} />
      </section>
      <theme.Visit ctx={ctx} heading={branch.title} />
    </>
  )
}
