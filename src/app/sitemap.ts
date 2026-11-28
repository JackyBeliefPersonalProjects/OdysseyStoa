import type { MetadataRoute } from 'next'
import { DEFAULT_LOCALE, LOCALE_META, localePath, resolveSiteLocales, type Locale } from '@/i18n/config'
import { getPayloadClient, getSite, siteUrl } from '@/lib/payload'

export const dynamic = 'force-dynamic'

/**
 * One entry per page and language, with hreflang alternates. A page appears in a language only
 * when it is actually translated (has its own title there).
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const payload = await getPayloadClient()
  const site = await getSite()
  const base = siteUrl(site)
  const { locales, defaultLocale } = resolveSiteLocales(site)
  const url = (l: Locale, p: string) => `${base}${localePath(l, p, defaultLocale)}`
  const published = { _status: { equals: 'published' as const } }

  // Which documents have a title in each locale (no fallback).
  const translated = async (collection: 'pages' | 'listings') => {
    const byLocale = new Map<Locale, Map<number, { slug: string; updatedAt: string }>>()
    for (const l of locales) {
      const { docs } = await payload.find({
        collection,
        where: published,
        pagination: false,
        depth: 0,
        locale: l,
        fallbackLocale: l === DEFAULT_LOCALE ? undefined : false,
        select: { slug: true, title: true, updatedAt: true },
      })
      byLocale.set(l, new Map(docs.filter((d) => d.title && d.slug).map((d) => [d.id, { slug: d.slug!, updatedAt: d.updatedAt }])))
    }
    return byLocale
  }

  const entries: MetadataRoute.Sitemap = []
  const add = (path: string, langs: Locale[], extra: Partial<MetadataRoute.Sitemap[number]> = {}) => {
    const languages = Object.fromEntries(langs.map((l) => [LOCALE_META[l].hreflang, url(l, path)]))
    for (const l of langs) entries.push({ url: url(l, path), alternates: { languages }, ...extra })
  }

  add('/', locales, { changeFrequency: 'weekly', priority: 1 })
  add('/listings', locales, { changeFrequency: 'daily', priority: 0.8 })

  const { docs: branches } = await payload.find({ collection: 'branches', where: { active: { equals: true } }, pagination: false, depth: 0, select: { slug: true, updatedAt: true } })
  if (branches.length) {
    add('/locations', locales, { changeFrequency: 'monthly', priority: 0.7 })
    for (const b of branches) if (b.slug) add(`/locations/${b.slug}`, locales, { lastModified: b.updatedAt, priority: 0.8 })
  }

  for (const [collection, prefix] of [
    ['pages', ''],
    ['listings', '/listings'],
  ] as const) {
    const byLocale = await translated(collection)
    const ids = new Set([...byLocale.values()].flatMap((m) => [...m.keys()]))
    for (const id of ids) {
      const langs = locales.filter((l) => byLocale.get(l)?.has(id))
      const doc = byLocale.get(langs[0])!.get(id)!
      if (collection === 'pages' && doc.slug === 'home') continue
      add(`${prefix}/${doc.slug}`, langs, { lastModified: doc.updatedAt })
    }
  }
  return entries
}
