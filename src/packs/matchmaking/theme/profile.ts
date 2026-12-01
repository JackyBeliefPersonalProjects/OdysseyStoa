import type { PageContext } from '@/i18n/server'
import type { ListingFieldDefinition } from '@/listing-fields/types'
import { attributeValues, listingTypeOf } from '@/lib/listing-display'
import type { Listing, ListingType } from '@/payload-types'

/** The handful of member facts the matchmaking themes lay out themselves. */
export interface Profile {
  /** "29", "29 歲", "29 años", or null. */
  age: string | null
  /** "5′6″ (168 cm) · Asian" in the visitor's language. */
  line: string
  languages: string[]
  /** True when the member has a video clip. */
  hasVideo: boolean
}

const labelsOf = (defs: ListingFieldDefinition[], name: string, value: unknown): string[] => {
  const def = defs.find((d) => d.name === name)
  const list = Array.isArray(value) ? value : value ? [value] : []
  return list.map((v) => def?.options?.find((o) => o.value === v)?.label ?? String(v))
}

export const profileOf = (
  ctx: PageContext,
  listing: Listing,
  listingType?: ListingType | null,
): Profile => {
  const v = attributeValues(listing)
  const defs = ((listingType ?? listingTypeOf(listing))?.fields ?? []) as ListingFieldDefinition[]
  const age = typeof v.age === 'number' ? ctx.t('match.yearsOld', { age: v.age }) : null
  const height = typeof v.height === 'string' ? v.height : ''
  const line = [height, ...labelsOf(defs, 'ethnicity', v.ethnicity)].filter(Boolean).join(' · ')
  return {
    age,
    line,
    languages: labelsOf(defs, 'languages', v.languages),
    hasVideo: !!listing.video,
  }
}
