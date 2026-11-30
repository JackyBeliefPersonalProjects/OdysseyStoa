import type { CollectionConfig } from 'payload'
import { anyone, isLoggedIn } from '@/access'
import { slugField } from '@/fields/slug'
import { t } from '@/lib/i18n'
import { GROUP_MORE } from '@/lib/admin-groups'

export const Categories: CollectionConfig = {
  slug: 'categories',
  labels: { singular: t('Category', '分类'), plural: t('Categories', '分类') },
  admin: { useAsTitle: 'title', group: GROUP_MORE, defaultColumns: ['title', 'slug', 'parent'] },
  access: { read: anyone, create: isLoggedIn, update: isLoggedIn, delete: isLoggedIn },
  fields: [
    { name: 'title', type: 'text', required: true, localized: true, label: t('Name', '名称') },
    slugField(),
    { name: 'description', type: 'textarea', localized: true, label: t('Description', '描述') },
    { name: 'image', type: 'upload', relationTo: 'media', label: t('Image', '图片') },
    {
      name: 'parent',
      type: 'relationship',
      relationTo: 'categories',
      label: t('Parent category', '上级分类'),
      admin: { position: 'sidebar' },
      filterOptions: ({ id }) => (id ? { id: { not_equals: id } } : true),
    },
    { name: 'order', type: 'number', defaultValue: 0, label: t('Sort order', '排序'), admin: { position: 'sidebar' } },
  ],
}
