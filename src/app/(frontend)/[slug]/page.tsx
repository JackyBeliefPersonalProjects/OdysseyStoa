import type { Metadata } from 'next'
import { draftMode } from 'next/headers'
import { notFound } from 'next/navigation'
import { cache } from 'react'
import { RenderBlocks } from '@/components/RenderBlocks'
import { getPayloadClient, getSite, mediaUrl } from '@/lib/payload'

export const findPageBySlug = cache(async (slug: string) => {
  const payload = await getPayloadClient()
  const { isEnabled: draft } = await draftMode()
  const { docs } = await payload.find({
    collection: 'pages',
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
  const page = await findPageBySlug((await params).slug)
  if (!page) return {}
  const og = mediaUrl(page.meta?.image)
  return {
    title: page.meta?.title || page.title,
    description: page.meta?.description || undefined,
    openGraph: og ? { images: [og] } : undefined,
  }
}

export default async function Page({ params }: Props) {
  const { slug } = await params
  if (slug === 'home') notFound() // served at "/"
  const [site, page] = await Promise.all([getSite(), findPageBySlug(slug)])
  if (!page) notFound()
  return <RenderBlocks blocks={page.layout} themeId={site.theme} />
}
