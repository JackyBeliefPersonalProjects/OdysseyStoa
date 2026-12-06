import { blankValue } from '@/lib/blank'
import type { Block, Endpoint, Field, Payload, PayloadRequest } from 'payload'
import { hasRole, type Role } from '@/access'
import { DEFAULT_LOCALE, isLocale, localeFromPrefix, type Locale } from '@/i18n/config'
import { createTranslator } from '@/i18n/messages'
import { wordingEntries, type WordingOverrides } from '@/i18n/wording'
import { odyssey } from '@/odyssey'
import { activePack } from '@/packs'

/**
 * "Edit on the site": a logged-in owner turns on edit mode on the public website, clicks a piece
 * of text and changes it there. This file is the server half:
 *
 *   GET  /api/odyssey/editables?path=/es/visit   what on that page can be changed, and from where
 *   POST /api/odyssey/edit                       change one of them
 *
 * The browser finds each text on the page by matching it against this list, so no theme or
 * component has to be marked up. Every write goes through Payload with the user's own access
 * (`overrideAccess: false`), so edit mode can change exactly what the admin forms can: owners
 * get page words, everyday wording and the site name; compliance wording and menus stay admin-only.
 */

export type EditSource = 'page' | 'wording' | 'site' | 'spotlight'

export interface Editable {
  source: EditSource
  /** Where the value lives inside its source, e.g. "<blockId>.heading" or "inquiry.send". */
  key: string
  /** The text as shown on the page in this language. */
  text: string
  /** What it is, in the admin's two languages. */
  label: { en: string; zh: string }
  multiline: boolean
  /**
   * 'text' can be changed right on the page. 'link' is formatted text (rich text): the page
   * points to its admin form instead. 'locked' is shown so the click explains itself, but only
   * the admin can change it (the main menu).
   */
  kind: 'text' | 'link' | 'locked'
  adminUrl?: string
  /** Set on main-menu links, so the page can tell them from the same words used elsewhere. */
  menu?: boolean
}

type Labelled = { en?: string; zh?: string } | string | false | undefined
const two = (label: Labelled, fallback: string) =>
  typeof label === 'object' && label
    ? { en: label.en ?? fallback, zh: label.zh ?? label.en ?? fallback }
    : { en: typeof label === 'string' ? label : fallback, zh: typeof label === 'string' ? label : fallback }

const join = (a: { en: string; zh: string }, b: { en: string; zh: string }) => ({ en: `${a.en} · ${b.en}`, zh: `${a.zh} · ${b.zh}` })

const SOURCE_LABEL: Record<EditSource, { en: string; zh: string }> = {
  page: { en: 'Page text', zh: '页面文字' },
  wording: { en: 'Site wording', zh: '网站用语' },
  site: { en: 'Site settings', zh: '站点设置' },
  spotlight: { en: 'Spotlight', zh: '头条推荐' },
}

/** Text fields of the site settings that show on every page. */
const SITE_FIELDS = [
  { name: 'name', label: { en: 'Site name', zh: '站点名称' }, multiline: false },
  { name: 'tagline', label: { en: 'Tagline', zh: '标语' }, multiline: false },
  { name: 'footerText', label: { en: 'Footer text', zh: '页脚文字' }, multiline: true },
] as const

const SPOTLIGHT_FIELDS = [
  { name: 'badge', label: { en: 'Badge', zh: '角标' }, multiline: false },
  { name: 'heading', label: { en: 'Heading', zh: '标题' }, multiline: false },
  { name: 'text', label: { en: 'Text', zh: '文字' }, multiline: true },
  { name: 'linkLabel', label: { en: 'Button label', zh: '按钮文字' }, multiline: false },
] as const

const MAX_LENGTH = 2000

/** "/es/visit?x=1" → { locale: "es", slug: "visit" }; listings and other routes have no page. */
export const parseSitePath = (path: string): { locale: Locale; slug: string | null } => {
  const clean = (path.split(/[?#]/)[0] || '/').replace(/\/+$/, '') || '/'
  const segments = clean.split('/').filter(Boolean)
  const locale = localeFromPrefix(segments[0])
  const rest = locale ? segments.slice(1) : segments
  if (rest.length === 0) return { locale: locale ?? DEFAULT_LOCALE, slug: 'home' }
  if (rest.length === 1 && !['listings', 'locations'].includes(rest[0])) {
    return { locale: locale ?? DEFAULT_LOCALE, slug: decodeURIComponent(rest[0]) }
  }
  return { locale: locale ?? DEFAULT_LOCALE, slug: null }
}

/** Words of a field an owner may change on the page: plain text, not links. */
const isWords = (field: Field): field is Field & { name: string; type: 'text' | 'textarea' } =>
  'name' in field && (field.type === 'text' || field.type === 'textarea') && !/Href$/.test(field.name)

const flatFields = (fields: Field[]): Field[] =>
  fields.flatMap((f) => (f.type === 'row' || f.type === 'collapsible' ? flatFields(f.fields) : [f]))

/** The paragraphs of a Lexical rich-text value, as plain text. */
export const richTextParagraphs = (value: unknown): string[] => {
  const out: string[] = []
  const textOf = (node: unknown): string => {
    if (!node || typeof node !== 'object') return ''
    const n = node as { text?: unknown; children?: unknown[] }
    if (typeof n.text === 'string') return n.text
    return Array.isArray(n.children) ? n.children.map(textOf).join('') : ''
  }
  const root = (value as { root?: { children?: unknown[] } } | null)?.root
  for (const child of root?.children ?? []) {
    const text = textOf(child).trim()
    if (text) out.push(text)
  }
  return out
}

type Row = { id?: string | null; blockType?: string } & Record<string, unknown>

/** The editable words of a page's sections, given the block definitions. */
export const pageEditables = (page: { id: number | string; layout?: unknown }, blocks: Block[], adminRoute = '/admin'): Editable[] => {
  const out: Editable[] = []
  const adminUrl = `${adminRoute}/collections/pages/${page.id}`
  for (const row of (Array.isArray(page.layout) ? page.layout : []) as Row[]) {
    const block = blocks.find((b) => b.slug === row.blockType)
    if (!block || !row.id) continue
    const blockLabel = two(block.labels?.singular as Labelled, block.slug)
    for (const field of flatFields(block.fields)) {
      if (!('name' in field)) continue
      const value = row[field.name]
      const label = join(blockLabel, two(field.label as Labelled, field.name))
      if (isWords(field) && typeof value === 'string' && value.trim()) {
        out.push({ source: 'page', key: `${row.id}.${field.name}`, text: value.trim(), label, multiline: field.type === 'textarea', kind: 'text' })
      } else if (field.type === 'richText') {
        for (const text of richTextParagraphs(value)) {
          out.push({ source: 'page', key: `${row.id}.${field.name}`, text, label, multiline: true, kind: 'link', adminUrl })
        }
      }
    }
  }
  return out
}

/** Everything a user can change on the page at `path`. */
export const collectEditables = async (payload: Payload, user: PayloadRequest['user'], path: string): Promise<{ locale: Locale; items: Editable[] }> => {
  const { locale, slug } = parseSitePath(path)
  const isAdmin = hasRole(user as { roles?: Role[] } | null, 'admin')
  const adminRoute = payload.config.routes.admin
  const items: Editable[] = []

  // 1. This page's sections.
  if (slug) {
    const { docs } = await payload.find({ collection: 'pages', where: { slug: { equals: slug } }, limit: 1, depth: 0, locale, overrideAccess: false, user })
    if (docs[0]) items.push(...pageEditables(docs[0], odyssey.blocks, adminRoute))
  }

  // 2. Headline entries (they show on pages with a spotlight section).
  const spotlights = await payload.find({ collection: 'spotlights', where: { active: { equals: true } }, limit: 50, depth: 0, locale, overrideAccess: false, user })
  for (const s of spotlights.docs) {
    for (const f of SPOTLIGHT_FIELDS) {
      const value = (s as unknown as Record<string, unknown>)[f.name]
      if (typeof value === 'string' && value.trim()) {
        items.push({ source: 'spotlight', key: `${s.id}.${f.name}`, text: value.trim(), label: join(SOURCE_LABEL.spotlight, f.label), multiline: f.multiline, kind: 'text' })
      }
    }
  }

  // 3. Site name, tagline, footer and the main menu.
  const site = (await payload.findGlobal({ slug: 'site', depth: 0, locale, overrideAccess: false, user })) as unknown as Record<string, unknown>
  for (const f of SITE_FIELDS) {
    const value = site[f.name]
    if (typeof value === 'string' && value.trim()) {
      items.push({ source: 'site', key: f.name, text: value.trim(), label: join(SOURCE_LABEL.site, f.label), multiline: f.multiline, kind: 'text' })
    }
  }
  // The menu is part of the site's structure: admins change it here, owners are told to ask.
  for (const item of (Array.isArray(site.navigation) ? site.navigation : []) as { id?: string; label?: string }[]) {
    if (item.id && typeof item.label === 'string' && item.label.trim()) {
      items.push({
        source: 'site',
        key: `navigation.${item.id}`,
        text: item.label.trim(),
        label: join(SOURCE_LABEL.site, { en: 'Menu link', zh: '菜单链接' }),
        multiline: false,
        kind: isAdmin ? 'text' : 'locked',
        menu: true,
      })
    }
  }

  // 4. Built-in wording, as it reads now. Strings with {placeholders} cannot be matched on the page.
  const overrides = (((await payload.findGlobal({ slug: 'wording', depth: 0 })) as { texts?: WordingOverrides }).texts ?? {}) as WordingOverrides
  const translate = createTranslator(locale, activePack.messages, overrides[locale])
  for (const entry of wordingEntries(activePack)) {
    if (entry.adminOnly && !isAdmin) continue
    const text = translate(entry.key).trim()
    if (!text || /\{\w+\}/.test(text)) continue
    items.push({ source: 'wording', key: entry.key, text, label: join(SOURCE_LABEL.wording, entry.label), multiline: text.length > 60, kind: 'text' })
  }

  return { locale, items }
}

export class EditError extends Error {
  constructor(
    message: string,
    public status = 400,
  ) {
    super(message)
  }
}

/** Change one text. Throws EditError for bad input; Payload's own errors (access) pass through. */
export const applyEdit = async (
  payload: Payload,
  user: PayloadRequest['user'],
  edit: { source: EditSource; key: string; locale: string; value: string; reset?: boolean },
): Promise<void> => {
  if (!user) throw new EditError('Log in first', 401)
  if (!isLocale(edit.locale)) throw new EditError('Unknown language')
  if (typeof edit.value !== 'string' || typeof edit.key !== 'string') throw new EditError('Bad request')
  const locale = edit.locale
  const value = edit.value.trim()
  if (value.length > MAX_LENGTH) throw new EditError(`Keep it under ${MAX_LENGTH} characters`)
  const as = { locale, user, overrideAccess: false } as const

  if (edit.source === 'wording') {
    const entry = wordingEntries(activePack).find((e) => e.key === edit.key)
    if (!entry) throw new EditError('Unknown wording')
    const isAdmin = hasRole(user as { roles?: Role[] }, 'admin')
    if (entry.adminOnly && !isAdmin) throw new EditError('Only the admin can change this text', 403)
    const doc = (await payload.findGlobal({ slug: 'wording', depth: 0 })) as { texts?: WordingOverrides }
    const texts: WordingOverrides = { ...(doc.texts ?? {}) }
    const row = { ...(texts[locale] ?? {}) }
    // "Back to the built-in text", or the same as it: no override needed. Empty is an override
    // too: it means "show nothing here".
    if (edit.reset || value === (entry.defaults[locale] ?? '')) delete row[edit.key]
    else row[edit.key] = value
    texts[locale] = row
    await payload.updateGlobal({ slug: 'wording', data: { texts }, user, overrideAccess: false })
    return
  }

  if (edit.source === 'site') {
    if (edit.key.startsWith('navigation.')) {
      if (!hasRole(user as { roles?: Role[] }, 'admin')) throw new EditError('Only the admin can change the menu', 403)
      const id = edit.key.slice('navigation.'.length)
      const site = (await payload.findGlobal({ slug: 'site', depth: 0, ...as })) as unknown as { navigation?: { id?: string; label?: string }[] }
      const navigation = (site.navigation ?? []).map((item) => (item.id === id ? { ...item, label: value } : item))
      if (!value || !(site.navigation ?? []).some((item) => item.id === id)) throw new EditError('A menu link needs a label')
      await payload.updateGlobal({ slug: 'site', data: { navigation } as never, ...as })
      return
    }
    const field = SITE_FIELDS.find((f) => f.name === edit.key)
    if (!field) throw new EditError('Unknown setting')
    if (field.name === 'name' && !value) throw new EditError('The site needs a name')
    await payload.updateGlobal({ slug: 'site', data: { [field.name]: value || blankValue(locale) } as never, ...as })
    return
  }

  const [id, fieldName] = edit.key.split('.')
  if (!id || !fieldName) throw new EditError('Bad request')

  if (edit.source === 'spotlight') {
    if (!SPOTLIGHT_FIELDS.some((f) => f.name === fieldName)) throw new EditError('Unknown field')
    await payload.update({ collection: 'spotlights', id: Number(id) || id, data: { [fieldName]: value || blankValue(locale) } as never, ...as })
    return
  }

  if (edit.source === 'page') {
    // The section id is unique across pages; find the page that holds it.
    //
    // Saving a section writes all its words for this language, so the page is read twice: as
    // stored for this language (no fallback), and as visitors see it (with fallback). Stored
    // values are kept as they are; text borrowed from the main language is only copied where
    // Payload requires a value (a required heading in a language not translated yet), which is
    // what saving the admin form in that language does too.
    const stored = await payload.find({ collection: 'pages', limit: 100, depth: 0, fallbackLocale: false, ...as })
    const page = stored.docs.find((p) => (p.layout ?? []).some((row) => row.id === id))
    const row = page?.layout?.find((r) => r.id === id) as Row | undefined
    const block = odyssey.blocks.find((b) => b.slug === row?.blockType)
    const field = block && flatFields(block.fields).find((f) => 'name' in f && f.name === fieldName)
    if (!page || !row || !field || !isWords(field)) throw new EditError('This text cannot be changed here')
    const shown = await payload.findByID({ collection: 'pages', id: page.id, depth: 0, ...as })
    const empty = (v: unknown) => v === undefined || v === null || v === ''
    const layout = (page.layout ?? []).map((r) => {
      const next: Row = { ...(r as Row) }
      const visible = (shown.layout ?? []).find((x) => x.id === r.id) as Row | undefined
      const def = odyssey.blocks.find((bl) => bl.slug === r.blockType)
      for (const f of def ? flatFields(def.fields) : []) {
        if ('name' in f && 'required' in f && f.required && empty(next[f.name]) && visible) next[f.name] = visible[f.name]
      }
      if (r.id === id) next[fieldName] = value || blankValue(locale, 'required' in field && Boolean(field.required))
      return next
    })
    // Saved as published: edit mode changes what visitors see, like the admin's Publish button.
    await payload.update({
      collection: 'pages',
      id: page.id,
      data: { title: page.title || shown.title, layout, _status: 'published' } as never,
      ...as,
    })
    return
  }

  throw new EditError('Bad request')
}

const json = (body: unknown, status = 200) => Response.json(body, { status, headers: { 'Cache-Control': 'no-store' } })

export const siteEditEndpoints: Endpoint[] = [
  {
    path: '/odyssey/editables',
    method: 'get',
    handler: async (req) => {
      if (!req.user) return json({ error: 'Log in first' }, 401)
      const path = new URL(req.url ?? '', 'http://x').searchParams.get('path') ?? '/'
      const { locale, items } = await collectEditables(req.payload, req.user, path)
      return json({
        locale,
        admin: hasRole(req.user as { roles?: Role[] }, 'admin'),
        adminRoute: req.payload.config.routes.admin,
        items,
      })
    },
  },
  {
    path: '/odyssey/edit',
    method: 'post',
    handler: async (req) => {
      if (!req.user) return json({ error: 'Log in first' }, 401)
      try {
        const body = (await req.json?.()) as { source: EditSource; key: string; locale: string; value: string; reset?: boolean }
        await applyEdit(req.payload, req.user, body)
        return json({ ok: true })
      } catch (err) {
        if (err instanceof EditError) return json({ error: err.message }, err.status)
        const status = (err as { status?: number }).status
        if (status === 403 || status === 401) return json({ error: 'You are not allowed to change this' }, status)
        req.payload.logger.error({ err, msg: '[odysseystoa] edit on site failed' })
        return json({ error: (err as Error).message || 'Could not save' }, 400)
      }
    },
  },
]
