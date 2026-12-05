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
    defaultColumns: ['internalName', 'badge', 'active', 'endsAt'],
    description: t(
      'What appears in the headline area, in this order: drag a row by its handle to move it. Leave the dates empty to show an entry all the time.',
      '头条区展示的内容，顺序和这里一样：按住每行左边的把手拖动即可调整。不填日期则一直显示。',
    ),
    preview: () => '/',
  },
  // Drag-and-drop order in the list (Payload keeps it in a hidden `_order` field).
  orderable: true,
  defaultSort: '_order',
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
      label: t('Name in this list', '在这个列表里的名称'),
      admin: { description: t('Only you see it. Leave empty to use the listing or heading.', '只有你能看到。留空则自动使用条目标题或头条标题。') },
      hooks: {
        beforeValidate: [
          // Named after the chosen listing (or the heading) unless the owner typed a name.
          async ({ value, data, req }) => {
            if (typeof value === 'string' && value.trim()) return value.trim()
            if (typeof data?.heading === 'string' && data.heading.trim()) return data.heading.trim()
            const ref = data?.listing
            const id = ref && typeof ref === 'object' ? (ref as { id?: number | string }).id : ref
            if (id) {
              const listing = await req.payload
                .findByID({ collection: 'listings', id: id as number | string, depth: 0, draft: true, req, select: { title: true } })
                .catch(() => null)
              if (listing?.title) return listing.title
            }
            return 'Spotlight'
          },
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
    // Replaced by drag-and-drop order. Kept so sites made before that keep their order: it is
    // read once, on the first start after the upgrade (see src/lib/on-init.ts).
    { name: 'order', type: 'number', defaultValue: 0, label: t('Order', '排序'), admin: { hidden: true } },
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
