import type { CollectionConfig } from 'payload'
import { isLoggedIn } from '@/access'
import { t } from '@/lib/i18n'
import { GROUP_DAILY } from '@/lib/admin-groups'
import { branchesRelationField } from './Branches'

/**
 * The "headline" area every vertical has (new beans this month, therapists available today,
 * this week's picks…). An entry points at a listing or carries its own image/text/link, and can
 * be scheduled. How it looks is up to the theme; the Spotlight page block places it.
 */
export const Spotlights: CollectionConfig = {
  slug: 'spotlights',
  labels: { singular: t('Spotlight', '头条推荐'), plural: t('Spotlights', '头条推荐') },
  admin: {
    useAsTitle: 'internalName',
    group: GROUP_DAILY,
    defaultColumns: ['internalName', 'listing', 'badge', 'startsAt', 'endsAt', 'order'],
    description: t(
      'What appears in the headline area. Lower order shows first; leave dates empty to show it all the time.',
      '头条区展示的内容。排序数字小的在前；不填日期则一直显示。',
    ),
  },
  defaultSort: 'order',
  access: {
    // Public reads are filtered to active entries by the site; the API only shows active ones too.
    read: ({ req }) => (req.user ? true : { active: { equals: true } }),
    create: isLoggedIn,
    update: isLoggedIn,
    delete: isLoggedIn,
  },
  fields: [
    {
      name: 'internalName',
      type: 'text',
      label: t('Name (admin only)', '名称（仅后台）'),
      admin: { description: t('Leave empty to use the listing or heading.', '留空则使用条目标题或头条标题。') },
      hooks: {
        beforeValidate: [
          ({ value, data }) =>
            (typeof value === 'string' && value.trim()) ||
            (typeof data?.heading === 'string' && data.heading) ||
            'Spotlight',
        ],
      },
    },
    {
      name: 'listing',
      type: 'relationship',
      relationTo: 'listings',
      label: t('Listing', '条目'),
      admin: { description: t('Show a listing, or fill in the fields below instead.', '选择一个条目，或改为填写下面的内容。') },
    },
    { name: 'badge', type: 'text', localized: true, label: t('Badge, e.g. "Limited" or "Available today"', '角标，例如「限量」「今日可约」') },
    { name: 'heading', type: 'text', localized: true, label: t('Heading (overrides listing title)', '标题（覆盖条目标题）') },
    { name: 'text', type: 'textarea', localized: true, label: t('Text', '文字') },
    { name: 'image', type: 'upload', relationTo: 'media', label: t('Image (overrides listing cover)', '图片（覆盖条目封面）') },
    {
      type: 'row',
      fields: [
        { name: 'linkLabel', type: 'text', localized: true, label: t('Button label', '按钮文字') },
        { name: 'linkHref', type: 'text', label: t('Button link', '按钮链接') },
      ],
    },
    branchesRelationField,
    { name: 'active', type: 'checkbox', defaultValue: true, label: t('Active', '启用'), admin: { position: 'sidebar' } },
    { name: 'order', type: 'number', defaultValue: 0, label: t('Order', '排序'), admin: { position: 'sidebar' } },
    {
      name: 'startsAt',
      type: 'date',
      label: t('Show from', '开始显示'),
      admin: { position: 'sidebar', date: { pickerAppearance: 'dayAndTime' } },
    },
    {
      name: 'endsAt',
      type: 'date',
      label: t('Show until', '结束显示'),
      admin: { position: 'sidebar', date: { pickerAppearance: 'dayAndTime' } },
    },
  ],
}
