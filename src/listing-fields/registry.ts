import type { ListingFieldType } from './types'

export type ListingFieldRegistry = ReadonlyMap<string, ListingFieldType>

export const createListingFieldRegistry = (types: ListingFieldType[]): ListingFieldRegistry => {
  const map = new Map<string, ListingFieldType>()
  for (const ft of types) {
    if (!/^[a-zA-Z][a-zA-Z0-9]*$/.test(ft.type)) {
      throw new Error(`[odysseystoa] invalid listing field type id "${ft.type}"`)
    }
    // Later registrations win, so an extension can override a built-in type.
    map.set(ft.type, ft)
  }
  return map
}
