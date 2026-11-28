import { describe, expect, it } from 'vitest'
import { builtinListingFieldTypes } from '@/listing-fields/builtin'
import { createListingFieldRegistry } from '@/listing-fields/registry'
import type { ListingFieldDefinition } from '@/listing-fields/types'
import { validateListingData } from '@/listing-fields/validate'

const registry = createListingFieldRegistry(builtinListingFieldTypes)

const defs: ListingFieldDefinition[] = [
  { name: 'bedrooms', label: 'Bedrooms', type: 'number', required: true },
  { name: 'style', label: 'Style', type: 'select', options: [{ label: 'Modern', value: 'modern' }] },
  { name: 'amenities', label: 'Amenities', type: 'multiSelect', options: [{ label: 'Pool', value: 'pool' }, { label: 'Gym', value: 'gym' }] },
  { name: 'website', label: 'Website', type: 'url' },
  { name: 'petFriendly', label: 'Pet friendly', type: 'boolean' },
]

describe('validateListingData', () => {
  it('coerces values and drops unknown keys', () => {
    const r = validateListingData(
      { bedrooms: '3', style: 'modern', amenities: ['pool', 'pool'], petFriendly: 'true', junk: 1 },
      defs,
      registry,
    )
    expect(r.errors).toEqual({})
    expect(r.data).toEqual({ bedrooms: 3, style: 'modern', amenities: ['pool'], petFriendly: true })
  })

  it('reports required and invalid values', () => {
    const r = validateListingData({ style: 'baroque', website: 'ftp://x' }, defs, registry)
    expect(Object.keys(r.errors).sort()).toEqual(['bedrooms', 'style', 'website'])
  })

  it('treats non-object input as empty', () => {
    expect(validateListingData('nope', defs, registry).errors.bedrooms).toMatch(/required/)
  })

  it('lets extensions override built-in types', () => {
    const custom = createListingFieldRegistry([
      ...builtinListingFieldTypes,
      { type: 'number', label: { en: 'N', zh: 'N' }, parse: () => ({ ok: true, value: 42 }), format: String },
    ])
    expect(validateListingData({ bedrooms: 'x' }, defs, custom).data.bedrooms).toBe(42)
  })
})
