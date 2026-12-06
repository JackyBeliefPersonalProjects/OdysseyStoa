import fs from 'fs/promises'
import path from 'path'
import type { CollectionSlug, Field, GlobalSlug, Payload } from 'payload'
import { SUPPORTED_LOCALES } from '@/i18n/config'
import { activePack } from '@/packs'
import { PRIVATE_COLLECTIONS } from './export'
import { BUNDLE_FORMAT, BUNDLE_VERSION, type BundleDoc, type ContentBundle } from './types'
import { alignRowIds, localesIn, pickLocale, remapRelations, stripSystemFields, type ResolveRef } from './walk'

export interface ImportOptions {
  /** Directory holding the bundle's media files (from an archive). Seeds may have none. */
  mediaDir?: string
  /** Delete existing content in the imported collections first. Without it they must be empty. */
  replace?: boolean
  /** Also import private collections (inquiries) when the bundle has them. */
  includePrivate?: boolean
  log?: (msg: string) => void
}

export interface ImportReport {
  created: Record<string, number>
  globals: string[]
  warnings: string[]
}

/** Import order: what is referenced comes first. Anything else follows in bundle order. */
const ORDER = ['media', 'branches', 'listing-types', 'categories', 'listings', 'pages', 'spotlights', 'team-members', 'inquiries']

/** Upgrade older bundle layouts here when BUNDLE_VERSION changes. */
const upgrade = (bundle: ContentBundle): ContentBundle => {
  if (bundle?.format !== BUNDLE_FORMAT) throw new Error('Not an OdysseyStoa content bundle')
  if (bundle.version > BUNDLE_VERSION) {
    throw new Error(`Bundle version ${bundle.version} is newer than this engine supports (${BUNDLE_VERSION}). Upgrade first.`)
  }
  return bundle
}

/**
 * A file from a site running another pack cannot be loaded as is: the pack decides the site's
 * wording, upload types and extra screens, so the result would be a half-working site. The pack
 * is chosen at deploy time (ODYSSEY_PACK), so say how to fix it instead of importing.
 */
export const packMismatch = (bundle: ContentBundle, sitePack: string = activePack.id): string | null => {
  if (!bundle.pack || bundle.pack === sitePack) return null
  return (
    `This file comes from a site running the "${bundle.pack}" pack, but this site runs "${sitePack}". ` +
    `Set ODYSSEY_PACK=${bundle.pack} in this site's .env file, restart it, then import again. Nothing was changed.`
  )
}

const ctx = { odysseyImport: true }

/**
 * Create every document of a bundle in this site, all locales, rewriting references to the new
 * ids. Works across databases (SQLite ↔ Postgres) because it goes through Payload's local API.
 */
export const importBundle = async (payload: Payload, input: ContentBundle, opts: ImportOptions = {}): Promise<ImportReport> => {
  const bundle = upgrade(input)
  const wrongPack = packMismatch(bundle)
  if (wrongPack) throw new Error(wrongPack)
  const log = opts.log ?? (() => undefined)
  const report: ImportReport = { created: {}, globals: [], warnings: [] }
  const defaultLocale = (SUPPORTED_LOCALES as readonly string[]).includes(bundle.defaultLocale) ? bundle.defaultLocale : 'en'

  const slugs = Object.keys(bundle.collections)
    .filter((s) => s in payload.collections)
    .filter((s) => opts.includePrivate || !PRIVATE_COLLECTIONS.has(s))
    .sort((a, b) => (ORDER.indexOf(a) + 1 || 99) - (ORDER.indexOf(b) + 1 || 99))
  for (const s of Object.keys(bundle.collections)) {
    if (!(s in payload.collections)) report.warnings.push(`Skipped unknown collection "${s}"`)
  }

  // Refuse to mix into existing content unless asked to replace it. Existing content is removed
  // in the reverse of the order it is created in (spotlights and listings before the media they
  // point to), so nothing is deleted while something else still refers to it.
  for (const slug of [...slugs].reverse()) {
    const { totalDocs } = await payload.count({ collection: slug as CollectionSlug, overrideAccess: true })
    if (!totalDocs) continue
    if (!opts.replace) throw new Error(`"${slug}" already has ${totalDocs} document(s). Import into an empty site, or use replace.`)
    log(`Deleting ${totalDocs} existing ${slug}`)
    const { errors } = await payload.delete({ collection: slug as CollectionSlug, where: { id: { exists: true } }, overrideAccess: true, context: ctx })
    // Stop rather than import next to leftovers (duplicate slugs, dropped references).
    if (errors.length) throw new Error(`Could not delete ${errors.length} existing ${slug}: ${errors[0].message}`)
  }

  const idMap = new Map<string, Map<string, string | number>>()
  const resolve: ResolveRef = (relationTo, id) => {
    const found = idMap.get(relationTo)?.get(String(id))
    return found === undefined ? { ok: false } : { ok: true, id: found }
  }
  const fieldsOf = (slug: string) => payload.collections[slug as CollectionSlug].config.fields as Field[]

  /** Write all locales of one document: create (or update) in the default locale, then the rest. */
  const writeLocales = async (slug: string, doc: BundleDoc, existingId?: string | number) => {
    const fields = fieldsOf(slug)
    const { data, missing } = remapRelations(fields, doc, resolve)
    const locales = localesIn(fields, data, defaultLocale).filter((l) => (SUPPORTED_LOCALES as readonly string[]).includes(l))
    const draft = data._status === 'draft'
    const base = stripSystemFields(pickLocale(fields, data, defaultLocale, defaultLocale).data)

    let id = existingId
    if (id === undefined) {
      const filename = typeof doc.filename === 'string' ? path.basename(doc.filename) : undefined
      let filePath: string | undefined
      if (slug === 'media') {
        filePath = filename && opts.mediaDir ? path.join(opts.mediaDir, filename) : undefined
        if (!filePath || !(await fs.stat(filePath).catch(() => null))) {
          report.warnings.push(`Media "${filename ?? doc.id}" has no file in the archive; skipped`)
          return { id: undefined, missing: 0 }
        }
      }
      const created = await payload.create({
        collection: slug as CollectionSlug,
        data: base as never,
        locale: defaultLocale as never,
        draft,
        filePath,
        overrideAccess: true,
        context: ctx,
      })
      id = created.id
    } else {
      await payload.update({ collection: slug as CollectionSlug, id, data: base as never, locale: defaultLocale as never, draft, overrideAccess: true, context: ctx })
    }

    for (const locale of locales) {
      if (locale === defaultLocale) continue
      const picked = pickLocale(fields, data, locale, defaultLocale)
      if (!picked.hasContent) continue
      const saved = await payload.findByID({ collection: slug as CollectionSlug, id: id!, depth: 0, locale: defaultLocale as never, draft: true, overrideAccess: true })
      const localeData = stripSystemFields(alignRowIds(fields, saved as unknown as Record<string, unknown>, picked.data))
      await payload.update({ collection: slug as CollectionSlug, id: id!, data: localeData as never, locale: locale as never, draft, overrideAccess: true, context: ctx })
    }
    return { id, missing }
  }

  const deferred: { slug: string; doc: BundleDoc; id: string | number }[] = []

  for (const slug of slugs) {
    const docs = bundle.collections[slug] ?? []
    const map = new Map<string, string | number>()
    idMap.set(slug, map)
    let n = 0
    for (const doc of docs) {
      try {
        const { id, missing } = await writeLocales(slug, doc)
        if (id === undefined) continue
        map.set(String(doc.id), id)
        if (missing) deferred.push({ slug, doc, id })
        n++
      } catch (err) {
        report.warnings.push(`${slug} "${String(doc.slug ?? doc.title ?? doc.id)}": ${(err as Error).message}`)
      }
    }
    report.created[slug] = n
    log(`Imported ${n}/${docs.length} ${slug}`)
  }

  // Second pass: references to documents created later (parent categories, cycles).
  for (const { slug, doc, id } of deferred) {
    try {
      const { missing } = await writeLocales(slug, doc, id)
      if (missing) report.warnings.push(`${slug} "${String(doc.slug ?? doc.id)}": ${missing} reference(s) to missing documents dropped`)
    } catch (err) {
      report.warnings.push(`${slug} "${String(doc.slug ?? doc.id)}": ${(err as Error).message}`)
    }
  }

  for (const [slug, raw] of Object.entries(bundle.globals ?? {})) {
    const config = payload.config.globals.find((g) => g.slug === slug)
    if (!config) {
      report.warnings.push(`Skipped unknown global "${slug}"`)
      continue
    }
    const fields = config.fields as Field[]
    const { data, missing } = remapRelations(fields, raw, resolve)
    if (missing) report.warnings.push(`Global ${slug}: ${missing} reference(s) to missing documents dropped`)
    const locales = localesIn(fields, data, defaultLocale)
    const base = stripSystemFields(pickLocale(fields, data, defaultLocale, defaultLocale).data)
    await payload.updateGlobal({ slug: slug as GlobalSlug, data: base as never, locale: defaultLocale as never, overrideAccess: true, context: ctx })
    for (const locale of locales) {
      if (locale === defaultLocale || !(SUPPORTED_LOCALES as readonly string[]).includes(locale)) continue
      const picked = pickLocale(fields, data, locale, defaultLocale)
      if (!picked.hasContent) continue
      const saved = await payload.findGlobal({ slug: slug as GlobalSlug, depth: 0, locale: defaultLocale as never, overrideAccess: true })
      const localeData = stripSystemFields(alignRowIds(fields, saved as unknown as Record<string, unknown>, picked.data))
      await payload.updateGlobal({ slug: slug as GlobalSlug, data: localeData as never, locale: locale as never, overrideAccess: true, context: ctx })
    }
    report.globals.push(slug)
  }

  return report
}

/** True when the site has no content yet (fresh install). */
export const isEmptySite = async (payload: Payload) => {
  for (const slug of ['listing-types', 'listings', 'pages'] as CollectionSlug[]) {
    const { totalDocs } = await payload.count({ collection: slug, overrideAccess: true })
    if (totalDocs) return false
  }
  return true
}
