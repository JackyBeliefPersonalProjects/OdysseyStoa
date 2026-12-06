import type { Field } from 'payload'
import { describe, expect, it } from 'vitest'
import { decrypt, encrypt, isEncrypted } from '@/portability/archive'
import { packMismatch } from '@/portability/import'
import type { ContentBundle } from '@/portability/types'
import { alignRowIds, localesIn, pickLocale, remapRelations, stripSystemFields } from '@/portability/walk'

const fields: Field[] = [
  { name: 'title', type: 'text', localized: true },
  { name: 'slug', type: 'text' },
  { name: 'heading', type: 'text', localized: true },
  { name: 'cover', type: 'upload', relationTo: 'media' },
  { name: 'tags', type: 'relationship', relationTo: 'categories', hasMany: true },
  {
    type: 'tabs',
    tabs: [{ label: 'More', fields: [{ name: 'body', type: 'richText', localized: true }] }],
  },
  {
    name: 'rows',
    type: 'array',
    fields: [
      { name: 'label', type: 'text', localized: true },
      { name: 'link', type: 'relationship', relationTo: 'pages' },
    ],
  },
] as Field[]

const doc = {
  id: 7,
  title: { en: 'Mug', es: 'Taza' },
  slug: 'mug',
  heading: {}, // Payload exports an empty localized field like this
  cover: 3,
  tags: [1, 2],
  body: { en: { root: { children: [{ type: 'upload', relationTo: 'media', value: 3 }] } } },
  rows: [{ id: 'r1', label: { en: 'Hi', 'zh-Hant': '你好' }, link: 9 }],
}

describe('pickLocale / localesIn', () => {
  it('lists every locale with a value', () => {
    expect(localesIn(fields, doc, 'en').sort()).toEqual(['en', 'es', 'zh-Hant'])
  })

  it('picks one locale and keeps shared fields', () => {
    const { data, hasContent } = pickLocale(fields, doc, 'es', 'en')
    expect(hasContent).toBe(true)
    expect(data.title).toBe('Taza')
    expect(data.slug).toBe('mug')
    expect(data).not.toHaveProperty('body')
  })

  it('treats an empty localized object as no value, not the string "{}"', () => {
    expect(pickLocale(fields, doc, 'en', 'en').data).not.toHaveProperty('heading')
  })

  it('treats a plain value on a localized field as the default locale', () => {
    const plain = { title: 'Mug' }
    expect(pickLocale(fields, plain, 'en', 'en').data.title).toBe('Mug')
    expect(pickLocale(fields, plain, 'es', 'en').hasContent).toBe(false)
  })

  it('reaches localized fields inside array rows', () => {
    const rows = pickLocale(fields, doc, 'zh-Hant', 'en').data.rows as { label?: string }[]
    expect(rows[0].label).toBe('你好')
  })
})

describe('remapRelations', () => {
  const ids: Record<string, Record<string, number>> = { media: { 3: 30 }, categories: { 1: 10 }, pages: {} }
  const resolve = (rel: string, id: unknown) => {
    const found = ids[rel]?.[String(id)]
    return found === undefined ? ({ ok: false } as const) : ({ ok: true, id: found } as const)
  }

  it('rewrites ids, including inside rich text, and counts missing ones', () => {
    const { data, missing } = remapRelations(fields, doc, resolve)
    expect(data.cover).toBe(30)
    expect(data.tags).toEqual([10])
    const body = data.body as { en: { root: { children: { value: unknown }[] } } }
    expect(body.en.root.children[0].value).toBe(30)
    expect((data.rows as { link: unknown }[])[0].link).toBeNull()
    expect(missing).toBe(2) // category 2 and page 9
  })
})

describe('alignRowIds / stripSystemFields', () => {
  it('copies saved row ids so a locale update writes into the same rows', () => {
    const out = alignRowIds(fields, { rows: [{ id: 'saved-1' }] }, { rows: [{ label: 'Hola' }] })
    expect(out.rows).toEqual([{ label: 'Hola', id: 'saved-1' }])
  })

  it('drops ids, timestamps and secrets', () => {
    expect(stripSystemFields({ id: 1, createdAt: 'x', hash: 'h', title: 't' })).toEqual({ title: 't' })
  })
})

describe('archive encryption', () => {
  it('round-trips with the right passphrase and refuses a wrong one', () => {
    const plain = Buffer.from('hello inquiries')
    const enc = encrypt(plain, 'correct horse')
    expect(isEncrypted(enc)).toBe(true)
    expect(decrypt(enc, 'correct horse').toString()).toBe('hello inquiries')
    expect(() => decrypt(enc, 'wrong')).toThrow(/passphrase/)
  })
})

describe('packMismatch', () => {
  const bundle = (pack?: string) => ({ pack }) as ContentBundle
  it('accepts a file from the same pack, and old files without one', () => {
    expect(packMismatch(bundle('matchmaking'), 'matchmaking')).toBeNull()
    expect(packMismatch(bundle(undefined), 'general')).toBeNull()
  })
  it('refuses a file from another pack and says which setting to change', () => {
    const msg = packMismatch(bundle('matchmaking'), 'general')
    expect(msg).toContain('ODYSSEY_PACK=matchmaking')
  })
})
