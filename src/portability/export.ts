import path from 'path'
import type { CollectionSlug, GlobalSlug, Payload } from 'payload'
import { DEFAULT_LOCALE } from '@/i18n/config'
import { activePack } from '@/packs'
import type { MediaFile } from './archive'
import { BUNDLE_FORMAT, BUNDLE_VERSION, type BundleDoc, type ContentBundle } from './types'

/** Collections never exported: accounts and Payload's own bookkeeping. */
const SKIP = new Set(['users', 'payload-preferences', 'payload-migrations', 'payload-locked-documents', 'payload-jobs', 'payload-kv'])
/** Exported only when private data is requested (they hold visitors' personal data). */
export const PRIVATE_COLLECTIONS = new Set(['inquiries'])

export interface ExportOptions {
  /** Include visitors' personal data (inquiries). Archives with it must be encrypted. */
  includePrivate?: boolean
}

export const mediaDirOf = (payload: Payload): string => {
  const upload = payload.collections.media?.config.upload
  const dir = (typeof upload === 'object' && upload?.staticDir) || process.env.MEDIA_DIR || 'media'
  return path.resolve(process.cwd(), dir)
}

/** Read the whole site's content (every locale) into a portable bundle. */
export const exportSite = async (
  payload: Payload,
  opts: ExportOptions = {},
): Promise<{ bundle: ContentBundle; media: MediaFile[] }> => {
  const collections: Record<string, BundleDoc[]> = {}
  for (const slug of Object.keys(payload.collections)) {
    if (SKIP.has(slug)) continue
    if (PRIVATE_COLLECTIONS.has(slug) && !opts.includePrivate) continue
    const { docs } = await payload.find({
      collection: slug as CollectionSlug,
      pagination: false,
      depth: 0,
      locale: 'all',
      overrideAccess: true,
    })
    collections[slug] = docs as unknown as BundleDoc[]
  }

  const globals: Record<string, Record<string, unknown>> = {}
  for (const g of payload.config.globals) {
    globals[g.slug] = (await payload.findGlobal({
      slug: g.slug as GlobalSlug,
      depth: 0,
      locale: 'all',
      overrideAccess: true,
    })) as unknown as Record<string, unknown>
  }

  const mediaDir = mediaDirOf(payload)
  const media: MediaFile[] = (collections.media ?? [])
    .map((d) => d.filename)
    .filter((f): f is string => typeof f === 'string' && f.length > 0)
    .map((filename) => ({ filename, absPath: path.join(mediaDir, path.basename(filename)) }))

  return {
    bundle: {
      format: BUNDLE_FORMAT,
      version: BUNDLE_VERSION,
      engineVersion: process.env.npm_package_version,
      pack: activePack.id,
      defaultLocale: DEFAULT_LOCALE,
      exportedAt: new Date().toISOString(),
      collections,
      globals,
    },
    media,
  }
}
