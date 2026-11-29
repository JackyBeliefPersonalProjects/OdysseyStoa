import type { Field, JSONField, Plugin } from 'payload'

type JsonValidate = NonNullable<JSONField['validate']>

export const MIN_AGE = 18

/** The error for a listing whose `age` field is under the minimum, or null when it is fine. */
export const ageProblem = (attributes: unknown): string | null => {
  if (!attributes || typeof attributes !== 'object') return null
  const raw = (attributes as Record<string, unknown>).age
  if (raw === undefined || raw === null || raw === '') return null
  const age = typeof raw === 'number' ? raw : Number(raw)
  if (!Number.isFinite(age) || age < MIN_AGE)
    return `Age must be ${MIN_AGE} or older. Only adults can be shown on this site.`
  return null
}

/**
 * Adults only: any listing with a custom field named `age` must be 18 or older, or it cannot be
 * saved. Wraps the validation of Listings' custom fields, so no schema (and no migration) changes.
 */
export const adultsOnly: Plugin = (config) => ({
  ...config,
  collections: (config.collections ?? []).map((collection) => {
    if (collection.slug !== 'listings') return collection
    return {
      ...collection,
      fields: collection.fields.map((field): Field => {
        if (!('name' in field) || field.name !== 'attributes' || field.type !== 'json') return field
        const original = field.validate as JsonValidate | undefined
        const validate: JsonValidate = async (value, options) => {
          const result = original ? await original(value, options) : true
          if (result !== true) return result
          return ageProblem(value) ?? true
        }
        return { ...field, validate }
      }),
    }
  }),
})
