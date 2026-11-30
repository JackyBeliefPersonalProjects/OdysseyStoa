import type { Field } from 'payload'
import { adminSees, isAdminField } from '@/access'
import { t } from '@/lib/i18n'

export const slugify = (input: string): string =>
  input
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9一-龥]+/g, '-')
    .replace(/^-+|-+$/g, '')

/** URL slug that defaults to a slugified copy of `sourceField` when left empty. */
export const slugField = (sourceField = 'title'): Field => ({
  name: 'slug',
  type: 'text',
  label: t('Slug', 'URL 别名'),
  index: true,
  unique: true,
  // Filled in automatically, so shop owners never see it.
  access: { update: isAdminField },
  admin: {
    position: 'sidebar',
    condition: adminSees,
    description: t('Leave empty to generate from the title.', '留空则根据标题自动生成。'),
  },
  hooks: {
    beforeValidate: [
      ({ value, data }) => {
        if (typeof value === 'string' && value.trim()) return slugify(value)
        const source = data?.[sourceField]
        return typeof source === 'string' ? slugify(source) : value
      },
    ],
  },
})
