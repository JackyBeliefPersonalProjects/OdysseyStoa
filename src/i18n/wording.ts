import type { VerticalPack } from '@/packs/types'
import { SUPPORTED_LOCALES, type Locale } from './config'
import { createTranslator } from './messages'
import { en } from './messages/en'

/**
 * Fixed front-end wording that the site's own team may reword in the admin (Shop info → Site
 * wording). Shop owners get the everyday strings below; everything else a pack adds (for
 * matchmaking: the 18+ screen, promises and safety notes) is listed for admins only, because it
 * is compliance text.
 */
export type WordingGroup = 'headings' | 'form' | 'labels'

export const WORDING_GROUPS: { id: WordingGroup; label: { en: string; zh: string } }[] = [
  { id: 'headings', label: { en: 'Headings and menu', zh: '标题和菜单' } },
  { id: 'form', label: { en: 'Message form and contact', zh: '留言表单和联系' } },
  { id: 'labels', label: { en: 'Small labels', zh: '小标签' } },
]

export const OWNER_WORDING: { key: string; group: WordingGroup; label: { en: string; zh: string } }[] = [
  { key: 'listings.title', group: 'headings', label: { en: 'Title of the browse page', zh: '商品列表页标题' } },
  { key: 'nav.browse', group: 'headings', label: { en: 'Menu link to the browse page', zh: '顶部菜单「浏览」' } },
  { key: 'spotlight.heading', group: 'headings', label: { en: 'Headline picks heading (default)', zh: '头条推荐区标题（默认）' } },
  { key: 'team.heading', group: 'headings', label: { en: 'Team section heading (default)', zh: '团队区标题（默认）' } },
  { key: 'detail.interested', group: 'form', label: { en: 'Item page: heading above the form', zh: '商品页：留言区标题' } },
  { key: 'detail.orDirect', group: 'form', label: { en: 'Item page: line above the contact buttons', zh: '商品页：联系按钮上方的提示' } },
  { key: 'inquiry.heading', group: 'form', label: { en: 'Message form heading', zh: '留言表单标题' } },
  { key: 'inquiry.message', group: 'form', label: { en: 'Message box label', zh: '留言框的提示' } },
  { key: 'inquiry.send', group: 'form', label: { en: 'Send button', zh: '发送按钮' } },
  { key: 'inquiry.thanks', group: 'form', label: { en: 'Thank-you after sending', zh: '发送成功后的感谢语' } },
  { key: 'contact.heading', group: 'headings', label: { en: 'Contact heading in the footer', zh: '页脚「联系我们」标题' } },
  { key: 'listing.soldOut', group: 'labels', label: { en: '"Sold out" label', zh: '「售罄」字样' } },
  { key: 'listing.comingSoon', group: 'labels', label: { en: '"Coming soon" label', zh: '「即将上线」字样' } },
  { key: 'visit.heading', group: 'headings', label: { en: 'Visit us heading (default)', zh: '到店信息标题（默认）' } },
  { key: 'branch.heading', group: 'headings', label: { en: 'Locations page title', zh: '分店列表页标题' } },
  { key: 'footer.rights', group: 'labels', label: { en: 'Copyright line in the footer', zh: '页脚版权字样' } },
]

export interface WordingEntry {
  key: string
  label: { en: string; zh: string }
  /** Which block of the owner's screen it is listed under (admin-only entries have none). */
  group?: WordingGroup
  adminOnly: boolean
  /** The built-in text per language, shown as the placeholder. */
  defaults: Partial<Record<Locale, string>>
}

/** Stored as { "zh-Hant": { "inquiry.send": "…" }, … }. Empty means "use the built-in text". */
export type WordingOverrides = Partial<Record<Locale, Record<string, string>>>

export const wordingEntries = (pack: VerticalPack): WordingEntry[] => {
  const translators = SUPPORTED_LOCALES.map((l) => [l, createTranslator(l, pack.messages)] as const)
  const defaultsOf = (key: string) => Object.fromEntries(translators.map(([l, t]) => [l, t(key)]))
  const ownerKeys = new Set(OWNER_WORDING.map((w) => w.key))
  const packOnly = Object.keys(pack.messages?.en ?? {}).filter((k) => !ownerKeys.has(k) && !(k in en))
  return [
    ...OWNER_WORDING.map((w) => ({ ...w, adminOnly: false, defaults: defaultsOf(w.key) })),
    ...packOnly.map((key) => ({ key, label: { en: key, zh: key }, adminOnly: true, defaults: defaultsOf(key) })),
  ]
}

/**
 * Keep only known keys and non-empty strings. Shop owners cannot change admin-only keys: their
 * values come from `previous`.
 */
export const cleanWording = (
  value: unknown,
  previous: unknown,
  entries: WordingEntry[],
  isAdmin: boolean,
): WordingOverrides => {
  const input = (value && typeof value === 'object' ? value : {}) as Record<string, Record<string, unknown>>
  const prev = (previous && typeof previous === 'object' ? previous : {}) as Record<string, Record<string, unknown>>
  const out: WordingOverrides = {}
  for (const locale of SUPPORTED_LOCALES) {
    const row: Record<string, string> = {}
    for (const e of entries) {
      const source = e.adminOnly && !isAdmin ? prev : input
      const v = source[locale]?.[e.key]
      if (typeof v !== 'string') continue
      // Exactly '' is kept: it means "show nothing here" (set by clearing a text on the site).
      if (v.trim() || v === '') row[e.key] = v.trim().slice(0, 1000)
    }
    if (Object.keys(row).length) out[locale] = row
  }
  return out
}
