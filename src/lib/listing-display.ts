import type { FormatContext, ListingFieldDefinition } from '@/listing-fields/types'
import { odyssey } from '@/odyssey'
import type { Listing, ListingType } from '@/payload-types'

export interface DisplayField {
  name: string
  label: string
  value: string
  /**
   * Set on rows that come from one multi-row field (a specs list): the field's name and label,
   * so a theme can show them together under their own heading.
   */
  group?: { name: string; label: string }
}

export const listingTypeOf = (listing: Listing): ListingType | null =>
  typeof listing.listingType === 'object' ? listing.listingType : null

/**
 * A listing's custom values for the current locale: shared values, with per-language text
 * (`localizedAttributes`) taking precedence for fields marked translatable.
 */
export const attributeValues = (listing: Listing): Record<string, unknown> => ({
  ...((listing.attributes ?? {}) as Record<string, unknown>),
  ...((listing.localizedAttributes ?? {}) as Record<string, unknown>),
})

/** Format a listing's custom values for display, in the order defined on its type. */
export const displayFields = (
  listing: Listing,
  listingType?: ListingType | null,
  filter: (def: ListingFieldDefinition) => boolean = () => true,
  fmt?: FormatContext,
): DisplayField[] => {
  const defs = (listingType?.fields ?? []) as ListingFieldDefinition[]
  const data = attributeValues(listing)
  return defs.filter(filter).flatMap((def) => {
    const value = data[def.name]
    const ft = odyssey.listingFieldTypes.get(def.type)
    if (value === undefined || value === null || value === '' || !ft) return []
    // Types holding several facts (specs) give one row per fact.
    if (ft.rows) {
      return ft.rows(value, def, fmt).map((row, i) => ({
        name: `${def.name}.${i}`,
        label: row.label,
        value: row.value,
        group: { name: def.name, label: def.label },
      }))
    }
    return [{ name: def.name, label: def.label, value: ft.format(value, def, fmt) }]
  })
}

export const cardFields = (listing: Listing, listingType?: ListingType | null, fmt?: FormatContext) =>
  displayFields(listing, listingType ?? listingTypeOf(listing), (d) => Boolean(d.showInCard), fmt)
