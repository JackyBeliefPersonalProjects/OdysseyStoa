import type { Metadata } from 'next'
import { RenderBlocks } from '@/components/RenderBlocks'
import { alternates, getPageContext } from '@/i18n/server'
import { fetchListings, findPageBySlug, isTranslated } from '@/lib/content'
import { localBusinessJsonLd } from '@/lib/structured-data'
import { resolveTheme } from '@/themes'

type Props = { params: Promise<{ locale: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const ctx = await getPageContext((await params).locale)
  const page = await findPageBySlug('home', ctx.locale)
  const translated = !page || (await isTranslated('pages', page.id, ctx.locale))
  return {
    ...(page?.meta?.title ? { title: { absolute: page.meta.title } } : {}),
    ...(page?.meta?.description ? { description: page.meta.description } : {}),
    alternates: alternates(ctx, '/'),
    ...(translated ? {} : { robots: { index: false } }),
  }
}

export default async function HomePage({ params }: Props) {
  const ctx = await getPageContext((await params).locale)
  const page = await findPageBySlug('home', ctx.locale)
  const jsonLd = localBusinessJsonLd(ctx)
  const ld = <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
  if (page) {
    return (
      <>
        {ld}
        <RenderBlocks ctx={ctx} blocks={page.layout} />
      </>
    )
  }
  // No "home" page yet: the theme's default homepage, so a fresh install isn't blank.
  const { HomeFallback } = resolveTheme(ctx.site.theme).components
  const { docs } = await fetchListings({}, { locale: ctx.locale, limit: 6, branch: ctx.branch })
  return (
    <>
      {ld}
      <HomeFallback ctx={ctx} listings={docs} />
    </>
  )
}
