import type { Field } from 'payload'
import { SUPPORTED_LOCALES } from '@/i18n/config'

/**
 * Field-tree helpers for moving documents between sites: splitting multi-locale data into one
 * object per locale, and rewriting relationship ids. They walk Payload's field config, so they
 * keep working when extensions or packs add fields.
 */

type Data = Record<string, unknown>

const isObject = (v: unknown): v is Data => typeof v === 'object' && v !== null && !Array.isArray(v)

/** `{ en: …, es: … }` with only locale keys. */
export const isLocaleMap = (v: unknown): v is Data =>
  isObject(v) && Object.keys(v).length > 0 && Object.keys(v).every((k) => (SUPPORTED_LOCALES as readonly string[]).includes(k))

type BlockLike = { slug: string; fields: Field[] }

const blocksOf = (field: Field): BlockLike[] => {
  if (field.type !== 'blocks') return []
  const f = field as unknown as { blocks?: BlockLike[]; blockReferences?: (BlockLike | string)[] }
  return [...(f.blocks ?? []), ...((f.blockReferences ?? []).filter((b) => typeof b === 'object') as BlockLike[])]
}

/** Fields that live at the same data level as their parent (row, collapsible, unnamed tabs). */
const expand = (fields: Field[]): Field[] =>
  fields.flatMap((f) => {
    if (f.type === 'row' || f.type === 'collapsible') return expand(f.fields)
    if (f.type === 'group' && !('name' in f && f.name)) return expand(f.fields)
    if (f.type === 'tabs') {
      return f.tabs.flatMap((tab) =>
        'name' in tab && tab.name
          ? [{ ...tab, type: 'group', name: tab.name, localized: (tab as { localized?: boolean }).localized } as unknown as Field]
          : expand(tab.fields),
      )
    }
    return [f]
  })

const childFields = (field: Field): Field[] | null =>
  field.type === 'group' || field.type === 'array' ? (field as { fields: Field[] }).fields : null

/** Recurse into the value of a non-leaf field with `fn`, preserving shape. */
const mapNested = (field: Field, value: unknown, fn: (fields: Field[], data: Data) => Data): unknown => {
  if (value === null || value === undefined) return value
  if (field.type === 'group') {
    const fields = childFields(field)!
    // An unnamed group just groups fields visually.
    return isObject(value) ? fn(fields, value) : value
  }
  if (field.type === 'array') {
    const fields = childFields(field)!
    return Array.isArray(value) ? value.map((row) => (isObject(row) ? fn(fields, row) : row)) : value
  }
  if (field.type === 'blocks') {
    const blocks = blocksOf(field)
    return Array.isArray(value)
      ? value.map((row) => {
          if (!isObject(row)) return row
          const block = blocks.find((b) => b.slug === row.blockType)
          return block ? fn(block.fields, row) : row
        })
      : value
  }
  return value
}

const hasChildren = (f: Field) => f.type === 'group' || f.type === 'array' || f.type === 'blocks'

/**
 * The data for one locale: localized fields take that locale's value (a plain value counts as
 * the default locale), everything else is kept. Returns `hasContent: false` when the document has
 * no value at all in that locale, so the importer can skip it.
 */
export const pickLocale = (
  fields: Field[],
  data: Data,
  locale: string,
  defaultLocale: string,
): { data: Data; hasContent: boolean } => {
  let hasContent = false
  const walk = (fs: Field[], d: Data, inLocalized: boolean): Data => {
    const out: Data = { ...d }
    for (const field of expand(fs)) {
      if (!('name' in field) || !field.name || !(field.name in d)) continue
      const name = field.name
      let value = d[name]
      const localized = !inLocalized && Boolean((field as { localized?: boolean }).localized)
      if (localized) {
        if (isLocaleMap(value)) value = value[locale]
        // An empty object is how Payload exports a localized field with no value in any locale.
        else if (isObject(value) && !Object.keys(value).length) value = undefined
        else if (locale !== defaultLocale) value = undefined
        if (value === undefined || value === null || value === '') {
          delete out[name]
          continue
        }
        hasContent = true
      }
      out[name] = hasChildren(field)
        ? mapNested(field, value, (cf, cd) => walk(cf, cd, inLocalized || localized))
        : value
    }
    return out
  }
  const result = walk(fields, data, false)
  return { data: result, hasContent }
}

/** Which locales a multi-locale document has values for (default locale always included). */
export const localesIn = (fields: Field[], data: Data, defaultLocale: string): string[] => {
  const found = new Set<string>([defaultLocale])
  const walk = (fs: Field[], d: Data, inLocalized: boolean) => {
    for (const field of expand(fs)) {
      if (!('name' in field) || !field.name) continue
      const value = d[field.name]
      const localized = !inLocalized && Boolean((field as { localized?: boolean }).localized)
      if (localized && isLocaleMap(value)) Object.keys(value).forEach((l) => found.add(l))
      if (hasChildren(field)) {
        const branches = localized && isLocaleMap(value) ? Object.values(value) : [value]
        for (const b of branches) mapNested(field, b, (cf, cd) => (walk(cf, cd, inLocalized || localized), cd))
      }
    }
  }
  walk(fields, data, false)
  return [...found]
}

export type ResolveRef = (relationTo: string, id: unknown) => { ok: true; id: string | number } | { ok: false }

/**
 * Rewrite relationship and upload ids (also inside rich text) using `resolve`. Unresolvable
 * references are dropped and reported through `missing`, so the caller can retry them once the
 * target exists (self-references, cycles) or report them.
 */
export const remapRelations = (fields: Field[], data: Data, resolve: ResolveRef): { data: Data; missing: number } => {
  let missing = 0

  const one = (relationTo: string, v: unknown): unknown => {
    const id = isObject(v) && 'id' in v ? v.id : v
    if (id === null || id === undefined || id === '') return id
    const r = resolve(relationTo, id)
    if (r.ok) return r.id
    missing++
    return undefined
  }

  const relValue = (field: Field, value: unknown): unknown => {
    const relationTo = (field as { relationTo: string | string[] }).relationTo
    const map = (v: unknown) => {
      if (Array.isArray(relationTo)) {
        if (!isObject(v) || typeof v.relationTo !== 'string') return undefined
        const id = one(v.relationTo, v.value)
        return id === undefined ? undefined : { relationTo: v.relationTo, value: id }
      }
      return one(relationTo, v)
    }
    if (Array.isArray(value)) return value.map(map).filter((v) => v !== undefined)
    const mapped = map(value)
    return mapped === undefined ? null : mapped
  }

  // Lexical upload/relationship nodes: { relationTo: 'media', value: <id or doc> }.
  const richText = (node: unknown): unknown => {
    if (Array.isArray(node)) return node.map(richText)
    if (!isObject(node)) return node
    const out: Data = {}
    for (const [k, v] of Object.entries(node)) out[k] = richText(v)
    if (typeof node.relationTo === 'string' && 'value' in node) {
      const id = one(node.relationTo, node.value)
      out.value = id === undefined ? null : id
    }
    return out
  }

  const walk = (fs: Field[], d: Data): Data => {
    const out: Data = { ...d }
    for (const field of expand(fs)) {
      if (!('name' in field) || !field.name || !(field.name in d)) continue
      const name = field.name
      const value = d[name]
      const localized = Boolean((field as { localized?: boolean }).localized) && isLocaleMap(value)
      const apply = (v: unknown): unknown => {
        if (field.type === 'relationship' || field.type === 'upload') return relValue(field, v)
        if (field.type === 'richText') return richText(v)
        if (hasChildren(field)) return mapNested(field, v, walk)
        return v
      }
      out[name] = localized
        ? Object.fromEntries(Object.entries(value as Data).map(([l, v]) => [l, apply(v)]))
        : apply(value)
    }
    return out
  }

  return { data: walk(fields, data), missing }
}

/**
 * Copy array/block row ids from a saved document onto `target`, row by row (same order), so a
 * later per-locale update writes into the same rows instead of replacing them.
 */
export const alignRowIds = (fields: Field[], saved: Data, target: Data): Data => {
  const walk = (fs: Field[], s: Data, t: Data): Data => {
    const out: Data = { ...t }
    for (const field of expand(fs)) {
      if (!('name' in field) || !field.name || !(field.name in t)) continue
      const name = field.name
      const sv = s?.[name]
      const tv = t[name]
      if (field.type === 'group' && isObject(sv) && isObject(tv)) {
        out[name] = walk(childFields(field)!, sv, tv)
      } else if ((field.type === 'array' || field.type === 'blocks') && Array.isArray(sv) && Array.isArray(tv)) {
        const blocks = blocksOf(field)
        out[name] = tv.map((row, i) => {
          const savedRow = sv[i]
          if (!isObject(row) || !isObject(savedRow)) return row
          const rowFields =
            field.type === 'array' ? childFields(field)! : (blocks.find((b) => b.slug === row.blockType)?.fields ?? [])
          return { ...walk(rowFields, savedRow, row), id: savedRow.id }
        })
      }
    }
    return out
  }
  return walk(fields, saved, target)
}

/** Strip fields that must not be written back (ids, timestamps, auth secrets, upload metadata). */
export const stripSystemFields = (data: Data, extra: string[] = []): Data => {
  const drop = new Set([
    'id',
    'createdAt',
    'updatedAt',
    'sizes',
    'url',
    'thumbnailURL',
    'filename',
    'mimeType',
    'filesize',
    'width',
    'height',
    'focalX',
    'focalY',
    'hash',
    'salt',
    'resetPasswordToken',
    'resetPasswordExpiration',
    'loginAttempts',
    'lockUntil',
    'sessions',
    'globalType',
    ...extra,
  ])
  return Object.fromEntries(Object.entries(data).filter(([k]) => !drop.has(k)))
}
