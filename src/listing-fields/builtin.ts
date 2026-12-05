import type { ListingFieldType, SpecPair, ValidationResult } from './types'

const ok = (value: unknown): ValidationResult => ({ ok: true, value })
const fail = (error: string): ValidationResult => ({ ok: false, error })

const optionValues = (def: { options?: { value: string }[] | null }) =>
  new Set((def.options ?? []).map((o) => o.value))

const optionLabel = (def: { options?: { label: string; value: string }[] | null }, v: string) =>
  def.options?.find((o) => o.value === v)?.label ?? v

export const MAX_PAIRS = 30
const PAIR_NAME_MAX = 60
const PAIR_VALUE_MAX = 200

/** The well-formed pairs of a stored value (anything else is ignored). */
export const pairsOf = (value: unknown): SpecPair[] =>
  Array.isArray(value)
    ? value.flatMap((row) => {
        if (!row || typeof row !== 'object') return []
        const { name, value: v } = row as Record<string, unknown>
        return typeof name === 'string' && typeof v === 'string' && name.trim() && v.trim()
          ? [{ name: name.trim(), value: v.trim() }]
          : []
      })
    : []

export const builtinListingFieldTypes: ListingFieldType[] = [
  {
    type: 'text',
    label: { en: 'Short text', zh: '单行文本' },
    filterMode: 'equals',
    translatable: true,
    input: 'text',
    parse: (raw) => (typeof raw === 'string' ? ok(raw.trim()) : fail('must be text')),
    format: (v) => String(v ?? ''),
  },
  {
    type: 'textarea',
    label: { en: 'Long text', zh: '多行文本' },
    filterMode: 'none',
    translatable: true,
    input: 'textarea',
    parse: (raw) => (typeof raw === 'string' ? ok(raw) : fail('must be text')),
    format: (v) => String(v ?? ''),
  },
  {
    type: 'number',
    label: { en: 'Number', zh: '数字' },
    filterMode: 'equals',
    input: 'number',
    parse: (raw) => {
      const n = typeof raw === 'number' ? raw : typeof raw === 'string' ? Number(raw) : NaN
      return Number.isFinite(n) ? ok(n) : fail('must be a number')
    },
    format: (v, def, ctx) => {
      // A three-letter unit such as USD is a currency: "$28.00" / "US$28.00".
      if (ctx && def.unit && /^[A-Z]{3}$/.test(def.unit)) {
        try {
          return new Intl.NumberFormat(ctx.intl, { style: 'currency', currency: def.unit }).format(Number(v))
        } catch {
          // not a currency code: fall through
        }
      }
      const n = ctx ? new Intl.NumberFormat(ctx.intl).format(Number(v)) : String(v)
      return def.unit ? `${n} ${def.unit}` : n
    },
  },
  {
    type: 'boolean',
    label: { en: 'Yes / No', zh: '是 / 否' },
    filterMode: 'equals',
    input: 'checkbox',
    parse: (raw) => {
      if (typeof raw === 'boolean') return ok(raw)
      if (raw === 'true' || raw === 'false') return ok(raw === 'true')
      return fail('must be true or false')
    },
    format: (v, _def, ctx) => (ctx ? ctx.t(v ? 'common.yes' : 'common.no') : v ? 'Yes' : 'No'),
  },
  {
    type: 'select',
    label: { en: 'Single choice', zh: '单选' },
    hasOptions: true,
    input: 'select',
    filterMode: 'equals',
    parse: (raw, def) =>
      typeof raw === 'string' && optionValues(def).has(raw)
        ? ok(raw)
        : fail('must be one of the defined options'),
    format: (v, def) => optionLabel(def, String(v)),
  },
  {
    type: 'multiSelect',
    label: { en: 'Multiple choice', zh: '多选' },
    hasOptions: true,
    input: 'multiSelect',
    filterMode: 'contains',
    parse: (raw, def) => {
      const allowed = optionValues(def)
      if (!Array.isArray(raw) || !raw.every((x) => typeof x === 'string' && allowed.has(x))) {
        return fail('must be a list of the defined options')
      }
      return ok(Array.from(new Set(raw)))
    },
    format: (v, def) =>
      Array.isArray(v) ? v.map((x) => optionLabel(def, String(x))).join(', ') : '',
  },
  {
    type: 'url',
    label: { en: 'Link', zh: '链接' },
    filterMode: 'none',
    input: 'url',
    parse: (raw) => {
      if (typeof raw !== 'string') return fail('must be a URL')
      try {
        const u = new URL(raw)
        return u.protocol === 'http:' || u.protocol === 'https:' ? ok(u.toString()) : fail('must be an http(s) URL')
      } catch {
        return fail('must be a URL')
      }
    },
    format: (v) => String(v ?? ''),
  },
  {
    type: 'email',
    label: { en: 'Email', zh: '邮箱' },
    filterMode: 'none',
    input: 'email',
    parse: (raw) =>
      typeof raw === 'string' && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(raw.trim())
        ? ok(raw.trim())
        : fail('must be an email address'),
    format: (v) => String(v ?? ''),
  },
  {
    type: 'date',
    label: { en: 'Date', zh: '日期' },
    filterMode: 'none',
    input: 'date',
    parse: (raw) => {
      if (typeof raw !== 'string' || Number.isNaN(Date.parse(raw))) return fail('must be a date (YYYY-MM-DD)')
      return ok(raw)
    },
    format: (v, _def, ctx) => {
      const d = new Date(String(v))
      return Number.isNaN(d.getTime())
        ? String(v)
        : d.toLocaleDateString(ctx?.intl ?? 'en-US', { dateStyle: 'medium', timeZone: 'UTC' })
    },
  },
  {
    // Free "name: value" lines the owner writes per listing, like a phone's "Color: Red",
    // "Memory: 128 GB". Unlike the other types, the names are not fixed on the listing type.
    type: 'pairs',
    label: { en: 'Specs (name: value list)', zh: '规格（名称：值 列表）' },
    filterMode: 'none',
    translatable: true,
    input: 'pairs',
    parse: (raw) => {
      if (!Array.isArray(raw)) return fail('must be a list of name and value pairs')
      const out: SpecPair[] = []
      for (const row of raw) {
        if (!row || typeof row !== 'object') return fail('must be a list of name and value pairs')
        const { name, value } = row as Record<string, unknown>
        const n = typeof name === 'string' ? name.trim() : ''
        const v = typeof value === 'string' ? value.trim() : typeof value === 'number' ? String(value) : ''
        if (!n && !v) continue // an empty line in the editor
        if (!n || !v) return fail('needs both a name and a value on every line')
        if (n.length > PAIR_NAME_MAX) return fail(`names can be at most ${PAIR_NAME_MAX} characters`)
        if (v.length > PAIR_VALUE_MAX) return fail(`values can be at most ${PAIR_VALUE_MAX} characters`)
        out.push({ name: n, value: v })
      }
      if (out.length > MAX_PAIRS) return fail(`can have at most ${MAX_PAIRS} lines`)
      return ok(out)
    },
    format: (v) =>
      pairsOf(v)
        .map((p) => `${p.name}: ${p.value}`)
        .join(' · '),
    rows: (v) => pairsOf(v).map((p) => ({ label: p.name, value: p.value })),
  },
]
