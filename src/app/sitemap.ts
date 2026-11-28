import type { MetadataRoute } from 'next'
import { getPayloadClient, getSite, siteUrl } from '@/lib/payload'

export const dynamic = 'force-dynamic'

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const payload = await getPayloadClient()
  const base = siteUrl(await getSite())
  const published = { _status: { equals: 'published' as const } }
  const [pages, listings] = await Promise.all([
    payload.find({ collection: 'pages', where: published, limit: 1000, depth: 0, select: { slug: true, updatedAt: true } }),
    payload.find({ collection: 'listings', where: published, limit: 5000, depth: 0, select: { slug: true, updatedAt: true } }),
  ])
  return [
    { url: `${base}/`, changeFrequency: 'weekly', priority: 1 },
    { url: `${base}/listings`, changeFrequency: 'daily', priority: 0.8 },
    ...pages.docs
      .filter((p) => p.slug && p.slug !== 'home')
      .map((p) => ({ url: `${base}/${p.slug}`, lastModified: p.updatedAt })),
    ...listings.docs.map((l) => ({ url: `${base}/listings/${l.slug}`, lastModified: l.updatedAt })),
  ]
}
