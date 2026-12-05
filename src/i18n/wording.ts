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
export const OWNER_WORDING: { key: string; label: { en: string; zh: string } }[] = [
  { key: 'listings.title', label: { en: 'Title of the browse page', zh: '商品列表页标题' } },
  { key: 'nav.browse', label: { en: 'Menu link to the browse page', zh: '顶部菜单「浏览」' } },
  { key: 'spotlight.heading', label: { en: 'Headline picks heading (default)', zh: '头条推荐区标题（默认）' } },
  { key: 'team.heading', label: { en: 'Team section heading (default)', zh: '团队区标题（默认）' } },
  { key: 'detail.interested', label: { en: 'Item page: heading above the form', zh: '商品页：留言区标题' } },
  { key: 'detail.orDirect', label: { en: 'Item page: line above the contact buttons', zh: '商品页：联系按钮上方的提示' } },
  { key: 'inquiry.heading', label: { en: 'Message form heading', zh: '留言表单标题' } },
  { key: 'inquiry.message', label: { en: 'Message box label', zh: '留言框的提示' } },
  { key: 'inquiry.send', label: { en: 'Send button', zh: '发送按钮' } },
  { key: 'inquiry.thanks', label: { en: 'Thank-you after sending', zh: '发送成功后的感谢语' } },
  { key: 'contact.heading', label: { en: 'Contact heading in the footer', zh: '页脚「联系我们」标题' } },
  { key: 'listing.soldOut', label: { en: '"Sold out" label', zh: '「售罄」字样' } },
  { key: 'listing.comingSoon', label: { en: '"Coming soon" label', zh: '「即将上线」字样' } },
  { key: 'visit.heading', label: { en: 'Visit us heading (default)', zh: '到店信息标题（默认）' } },
  { key: 'branch.heading', label: { en: 'Locations page title', zh: '分店列表页标题' } },
  { key: 'footer.rights', label: { en: 'Copyright line in the footer', zh: '页脚版权字样' } },
]

export interface WordingEntry {
  key: string
  label: { en: string; zh: string }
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
      if (typeof v === 'string' && v.trim()) row[e.key] = v.trim().slice(0, 1000)
    }
    if (Object.keys(row).length) out[locale] = row
  }
  return out
}
