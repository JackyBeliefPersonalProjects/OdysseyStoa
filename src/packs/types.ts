import type { OdysseyExtension } from '@/extensions/types'
import type { Locale } from '@/i18n/config'
import type { Messages } from '@/i18n/messages'
import type { Localized } from '@/listing-fields/types'
import type { ContentBundle } from '@/portability/types'
import type { ThemeManifest } from '@/themes/manifest'

/**
 * A vertical pack: everything that makes OdysseyStoa fit one kind of business (coffee shop,
 * massage studio, matchmaker…) out of the box.
 *
 * Packs are mostly data. Server parts (field types, blocks, collections) are merged for EVERY
 * pack, active or not, so all sites share one database schema and one set of migrations; the
 * active pack (env ODYSSEY_PACK) only decides defaults: theme, starter content, strings and
 * structured-data types. Front-end theme components live in the pack's `frontend.tsx`.
 */
export interface VerticalPack {
  /** Unique, kebab-case; the value of ODYSSEY_PACK. */
  id: string
  label: Localized
  description?: Localized
  /** Schema/server additions, merged like any extension. */
  extension?: Omit<OdysseyExtension, 'name' | 'themes'>
  /** Themes this pack ships (metadata only; components in the pack's `frontend.tsx`). */
  themes?: ThemeManifest[]
  /** Theme new sites start with; defaults to the pack's first theme, else "classic". */
  defaultTheme?: string
  /**
   * What listings are called in the admin menu, in the owner's words ("Products", "Members").
   * Defaults to "Products & services".
   */
  listingLabels?: { singular: { en: string; zh: string }; plural: { en: string; zh: string } }
  /** Languages a new site of this pack starts with, besides the default. */
  suggestedLocales?: Locale[]
  /** UI strings that add to or override the core strings. */
  messages?: Partial<Record<Locale, Messages>>
  /** Starter content: listing types, categories, pages, sample listings, site settings. */
  seed?: ContentBundle
  /**
   * Folder (relative to the project root) holding the image files that `seed.collections.media`
   * refers to by filename. Keep it under `public/` so it ships in the Docker image.
   */
  seedMediaDir?: string
  /** schema.org types used in structured data. */
  schemaOrg?: {
    /** The business itself, e.g. "CafeOrCoffeeShop". Defaults to "LocalBusiness". */
    business?: string
    /** Each listing, keyed by listing-type slug; defaults to "Product". */
    listing?: Record<string, string>
  }
}

export const definePack = (pack: VerticalPack): VerticalPack => pack
