import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { RenderBlocks } from '@/components/RenderBlocks'
import { alternates, getPageContext } from '@/i18n/server'
import { findPageBySlug, isTranslated } from '@/lib/content'
import { mediaUrl } from '@/lib/payload'

type Props = { params: Promise<{ locale: string; slug: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, slug } = await params
  const ctx = await getPageContext(locale)
  const page = await findPageBySlug(slug, ctx.locale)
  if (!page) return {}
  const og = mediaUrl(page.meta?.image)
  const translated = await isTranslated('pages', page.id, ctx.locale)
  return {
    title: page.meta?.title || page.title,
    description: page.meta?.description || undefined,
    openGraph: og ? { images: [og] } : undefined,
    alternates: alternates(ctx, `/${page.slug}`),
    ...(translated ? {} : { robots: { index: false } }),
  }
}

export default async function Page({ params }: Props) {
  const { locale, slug } = await params
  if (slug === 'home') notFound() // served at "/"
  const ctx = await getPageContext(locale)
  const page = await findPageBySlug(slug, ctx.locale)
  if (!page) notFound()
  return <RenderBlocks ctx={ctx} blocks={page.layout} />
}
