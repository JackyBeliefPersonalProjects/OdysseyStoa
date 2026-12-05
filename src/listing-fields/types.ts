/**
 * Merchant-defined listing fields.
 *
 * A ListingType stores an ordered list of `ListingFieldDefinition`s. Each Listing stores its
 * values in a single JSON column (`attributes`), keyed by `ListingFieldDefinition.name`, and is
 * validated at runtime against its ListingType. This avoids generating database tables at
 * runtime while keeping the data queryable (`where: { 'attributes.city': { equals: 'Paris' } }`).
 */

export type Localized = { en: string; zh: string }

export interface ListingFieldOption {
  label: string
  value: string
}

/** One field as stored on a ListingType document. */
export interface ListingFieldDefinition {
  name: string
  label: string
  type: string
  required?: boolean | null
  /** Show as a filter on the public listing index. */
  filterable?: boolean | null
  /** Show on listing cards (not just the detail page). */
  showInCard?: boolean | null
  helpText?: string | null
  /** Used by `select` and `multiSelect`. */
  options?: ListingFieldOption[] | null
  /** Used by `number`. */
  unit?: string | null
  /**
   * Text values that differ per language (e.g. a tasting note). Stored per locale in
   * `Listing.localizedAttributes`; all other values are shared by every language.
   */
  translatable?: boolean | null
}

/** Passed to `format` so values can be rendered in the visitor's language. */
export interface FormatContext {
  /** Intl locale, e.g. "es-US". */
  intl: string
  /** Translate a core UI string (e.g. "common.yes"). */
  t: (key: string) => string
}

export type ValidationResult = { ok: true; value: unknown } | { ok: false; error: string }

/**
 * A pluggable field type. Register new ones through an OdysseyStoa extension
 * (see `src/extensions/types.ts`); the type picker in the admin updates automatically.
 */
export interface ListingFieldType {
  type: string
  label: Localized
  /** Coerce and validate a non-empty raw value. Empty values are handled by the caller. */
  parse: (raw: unknown, def: ListingFieldDefinition) => ValidationResult
  /** Plain-text rendering for cards, detail pages and meta descriptions. */
  format: (value: unknown, def: ListingFieldDefinition, ctx?: FormatContext) => string
  /** Whether this type uses `options`. */
  hasOptions?: boolean
  /** How the public filter should match: exact value, or "contains" for arrays. */
  filterMode?: 'equals' | 'contains' | 'none'
  /** Whether the `translatable` option makes sense for this type (free text). */
  translatable?: boolean
  /** Which input the admin form editor renders. Defaults to a text box. */
  input?: 'text' | 'textarea' | 'number' | 'checkbox' | 'select' | 'multiSelect' | 'url' | 'email' | 'date' | 'pairs'
  /**
   * For values that hold several facts (e.g. a list of "name: value" specs): one display row per
   * fact, instead of the single row built from `format`.
   */
  rows?: (value: unknown, def: ListingFieldDefinition, ctx?: FormatContext) => { label: string; value: string }[]
}

/** One line of a `pairs` (specs) field, e.g. { name: "Color", value: "Red" }. */
export interface SpecPair {
  name: string
  value: string
}
