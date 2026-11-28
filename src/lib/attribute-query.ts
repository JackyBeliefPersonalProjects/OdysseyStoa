import type { Payload, Where } from 'payload'

/**
 * Build a `where` clause for one custom attribute.
 *
 * Array values (multiSelect) need a different operator per database in Payload 3.94:
 * SQLite matches array membership with `contains`, while Postgres matches it with `equals`
 * (its JSON `contains` currently generates invalid jsonpath). Scalars use `equals` everywhere.
 */
export const attributeWhere = (
  payload: Payload,
  name: string,
  value: unknown,
  mode: 'equals' | 'contains',
): Where => {
  const op = mode === 'contains' && payload.db.name !== 'postgres' ? 'contains' : 'equals'
  return { [`attributes.${name}`]: { [op]: value } }
}
