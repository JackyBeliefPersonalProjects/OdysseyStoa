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

describe('pairs (specs) field', () => {
  const specDefs: ListingFieldDefinition[] = [{ name: 'specs', label: 'Specs', type: 'pairs' }]
  const check = (specs: unknown, required = false) =>
    validateListingData({ specs }, [{ ...specDefs[0], required }], registry)
  const pairs = registry.get('pairs')!

  it('keeps name and value lines, trimmed, and drops empty lines', () => {
    const r = check([{ name: ' Color ', value: ' Red ' }, { name: '', value: '' }, { name: 'Memory', value: 128 }])
    expect(r.errors).toEqual({})
    expect(r.data.specs).toEqual([
      { name: 'Color', value: 'Red' },
      { name: 'Memory', value: '128' },
    ])
  })
  it('refuses half-filled lines, wrong shapes and too many lines', () => {
    expect(check([{ name: 'Color', value: '' }]).errors.specs).toMatch(/both a name and a value/)
    expect(check('Color: Red').errors.specs).toMatch(/list/)
    expect(check([{ name: 'x'.repeat(61), value: 'y' }]).errors.specs).toMatch(/60/)
    expect(check(Array.from({ length: 31 }, (_, i) => ({ name: `n${i}`, value: 'v' }))).errors.specs).toMatch(/30/)
  })
  it('treats only-empty lines as no value', () => {
    expect(check([{ name: '', value: ' ' }]).data).toEqual({})
    expect(check([{ name: '', value: '' }], true).errors.specs).toMatch(/required/)
  })
  it('shows one row per line, and one joined line as plain text', () => {
    const value = [{ name: 'Color', value: 'Red' }, { name: 'Memory', value: '128 GB' }]
    expect(pairs.rows!(value, specDefs[0])).toEqual([
      { label: 'Color', value: 'Red' },
      { label: 'Memory', value: '128 GB' },
    ])
    expect(pairs.format(value, specDefs[0])).toBe('Color: Red · Memory: 128 GB')
  })
})

