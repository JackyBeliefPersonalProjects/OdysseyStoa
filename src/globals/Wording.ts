import type { GlobalConfig } from 'payload'
import { anyone, hasRole, isLoggedIn } from '@/access'
import { DEFAULT_LOCALE } from '@/i18n/config'
import { cleanWording, wordingEntries } from '@/i18n/wording'
import { GROUP_SHOP } from '@/lib/admin-groups'
import { t } from '@/lib/i18n'
import { activePack } from '@/packs'

/**
 * Site wording: the fixed text on buttons, forms and headings, reworded per site and language.
 * Empty cells use the built-in text. Shop owners edit the everyday strings; compliance text a
 * pack adds is admin-only (enforced in the hook, not just hidden).
 */
export const createWording = (): GlobalConfig => {
  const entries = wordingEntries(activePack)
  return {
    slug: 'wording',
    label: t('Site wording', '网站用语'),
    admin: {
      group: GROUP_SHOP,
      description: t(
        'Buttons, form text and headings that are built into the site. Leave a box empty to keep the built-in text (shown in grey).',
        '网站自带的按钮、表单提示和标题。空着就用灰色显示的默认文字，填了就用你的。',
      ),
    },
    access: { read: anyone, update: isLoggedIn },
    fields: [
      {
        name: 'texts',
        type: 'json',
        label: false,
        admin: {
          components: {
            Field: {
              path: '@/components/admin/WordingField#WordingField',
              clientProps: { entries, defaultLocale: DEFAULT_LOCALE },
            },
          },
        },
      },
    ],
    hooks: {
      beforeChange: [
        ({ data, originalDoc, req }) => {
          // No user = the server itself (import, seed), which is trusted like an admin.
          const trusted = !req.user || hasRole(req.user as never, 'admin')
          data.texts = cleanWording(data.texts, originalDoc?.texts, entries, trusted)
          return data
        },
      ],
    },
  }
}
