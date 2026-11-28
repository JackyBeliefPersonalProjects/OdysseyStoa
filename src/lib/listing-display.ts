import type { ListingFieldDefinition } from '@/listing-fields/types'
import { odyssey } from '@/odyssey'
import type { Listing, ListingType } from '@/payload-types'

export interface DisplayField {
  name: string
  label: string
  value: string
}

export const listingTypeOf = (listing: Listing): ListingType | null =>
  typeof listing.listingType === 'object' ? listing.listingType : null

/** Format a listing's custom values for display, in the order defined on its type. */
export const displayFields = (
  listing: Listing,
  listingType?: ListingType | null,
  filter: (def: ListingFieldDefinition) => boolean = () => true,
): DisplayField[] => {
  const defs = (listingType?.fields ?? []) as ListingFieldDefinition[]
  const data = (listing.attributes ?? {}) as Record<string, unknown>
  return defs.filter(filter).flatMap((def) => {
    const value = data[def.name]
    const ft = odyssey.listingFieldTypes.get(def.type)
    if (value === undefined || value === null || value === '' || !ft) return []
    return [{ name: def.name, label: def.label, value: ft.format(value, def) }]
  })
}

export const cardFields = (listing: Listing, listingType?: ListingType | null) =>
  displayFields(listing, listingType ?? listingTypeOf(listing), (d) => Boolean(d.showInCard))
