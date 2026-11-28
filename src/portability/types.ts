/**
 * The portable content format shared by exports, imports and vertical-pack seed data.
 *
 * Documents keep their original `id`s, which only serve as reference keys inside the bundle: the
 * importer creates new documents and rewrites every relationship to the new ids, so a bundle
 * exported from SQLite imports into Postgres (and the other way round).
 *
 * Localized fields are either a plain value (meaning: the default locale) or an object keyed by
 * locale code, e.g. `{ "en": "Espresso", "zh-Hant": "濃縮咖啡" }`.
 */
export interface ContentBundle {
  format: 'odysseystoa-content'
  /** Bumped when the bundle layout changes; the importer upgrades older bundles. */
  version: 1
  /** Engine version that wrote it (package.json version). */
  engineVersion?: string
  /** Vertical pack the site was running. */
  pack?: string
  /** Locale that plain (non-map) localized values belong to. */
  defaultLocale: string
  exportedAt?: string
  collections: Record<string, BundleDoc[]>
  globals: Record<string, Record<string, unknown>>
}

export type BundleDoc = Record<string, unknown> & { id: string | number }

export const BUNDLE_FORMAT = 'odysseystoa-content' as const
export const BUNDLE_VERSION = 1 as const
