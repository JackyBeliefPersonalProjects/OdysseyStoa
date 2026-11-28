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
  format: (value: unknown, def: ListingFieldDefinition) => string
  /** Whether this type uses `options`. */
  hasOptions?: boolean
  /** How the public filter should match: exact value, or "contains" for arrays. */
  filterMode?: 'equals' | 'contains' | 'none'
}
