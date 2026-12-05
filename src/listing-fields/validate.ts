import type { ListingFieldRegistry } from './registry'
import type { ListingFieldDefinition } from './types'

export interface ListingDataResult {
  /** Cleaned values: coerced, with unknown keys and empty values dropped. */
  data: Record<string, unknown>
  /** Human-readable errors keyed by field name. Empty when valid. */
  errors: Record<string, string>
}

const isEmpty = (v: unknown) =>
  v === undefined || v === null || v === '' || (Array.isArray(v) && v.length === 0)

/** Validate a Listing's `data` JSON against its ListingType's field definitions. */
export const validateListingData = (
  raw: unknown,
  definitions: ListingFieldDefinition[],
  registry: ListingFieldRegistry,
): ListingDataResult => {
  const input = raw && typeof raw === 'object' && !Array.isArray(raw) ? (raw as Record<string, unknown>) : {}
  const data: Record<string, unknown> = {}
  const errors: Record<string, string> = {}

  for (const def of definitions) {
    const value = input[def.name]
    if (isEmpty(value)) {
      if (def.required) errors[def.name] = `${def.label} is required`
      continue
    }
    const fieldType = registry.get(def.type)
    if (!fieldType) {
      errors[def.name] = `${def.label}: unknown field type "${def.type}"`
      continue
    }
    const result = fieldType.parse(value, def)
    if (!result.ok) errors[def.name] = `${def.label} ${result.error}`
    else if (!isEmpty(result.value)) data[def.name] = result.value
    else if (def.required) errors[def.name] = `${def.label} is required`
  }

  return { data, errors }
}

export const formatErrors = (errors: Record<string, string>): string =>
  Object.values(errors).join('; ')
