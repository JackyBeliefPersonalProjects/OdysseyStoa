import type { Block, CollectionConfig, Field } from 'payload'
import { APIError } from 'payload'
import { adminSees, hasRole, isAdmin, isAdminField, isLoggedIn, publishedOrLoggedIn } from '@/access'
import { slugField } from '@/fields/slug'
import { t } from '@/lib/i18n'
import { sitePath } from '@/lib/site-path'
import { GROUP_SHOP } from '@/lib/admin-groups'

/** Field types a shop owner may change inside a page section: words and pictures. */
const OWNER_TYPES = new Set(['text', 'textarea', 'richText', 'upload'])

/**
 * Inside a section, everything that is not words or a picture (which listings a grid shows, how
 * many, a button's link…) is the page's structure: admin-only, hidden from shop owners.
 */
const lockStructure = (field: Field): Field => {
  if (field.type === 'row' || field.type === 'collapsible' || field.type === 'group') {
    return { ...field, fields: field.fields.map(lockStructure) } as Field
  }
  const isLink = 'name' in field && /Href$/.test(field.name)
  if (OWNER_TYPES.has(field.type) && !isLink) return field
  if (!('name' in field) || field.type === 'ui') return field
  return {
    ...field,
    access: { ...('access' in field ? field.access : {}), update: isAdminField },
    admin: { ...field.admin, condition: adminSees },
  } as Field
}

const ownerBlocks = (blocks: Block[]): Block[] => blocks.map((b) => ({ ...b, fields: b.fields.map(lockStructure) }))

type Row = { id?: string | null; blockType?: string }
const shape = (rows: unknown) => (Array.isArray(rows) ? (rows as Row[]).map((r) => `${r.blockType}:${r.id}`).join('|') : '')

/**
 * Static pages built from blocks. The page with slug "home" is the homepage.
 * Shop owners can change the words and pictures of every section; adding, removing or reordering
 * sections, and creating or deleting pages, stays with the admin.
 */
export const createPages = (blocks: Block[]): CollectionConfig => ({
  slug: 'pages',
  labels: { singular: t('Page', '页面'), plural: t('Pages', '页面文字') },
  admin: {
    useAsTitle: 'title',
    group: GROUP_SHOP,
    defaultColumns: ['title', 'slug', '_status', 'updatedAt'],
    preview: (doc, { locale }) => sitePath(doc.slug === 'home' ? '/' : `/${String(doc.slug ?? '')}`, locale),
    description: t(
      'The page with slug "home" is the homepage. Change the words and pictures of each section here.',
      '首页和其他页面的标题、文字和图片都在这里改。',
    ),
  },
  versions: { drafts: true },
  access: { read: publishedOrLoggedIn, create: isAdmin, update: isLoggedIn, delete: isAdmin },
  fields: [
    {
      name: 'ownerNotice',
      type: 'ui',
      admin: { components: { Field: '@/components/admin/PageOwnerNotice#PageOwnerNotice' } },
    },
    { name: 'title', type: 'text', required: true, localized: true, label: t('Title', '标题') },
    slugField(),
    { name: 'layout', type: 'blocks', blocks: ownerBlocks(blocks), label: t('Sections', '页面区块') },
  ],
  hooks: {
    beforeChange: [
      ({ data, originalDoc, operation, req }) => {
        if (operation !== 'update' || hasRole(req.user as never, 'admin') || !('layout' in data)) return data
        if (shape(data.layout) !== shape(originalDoc?.layout)) {
          throw new APIError(
            'Only the admin can add, remove or reorder sections. 只有管理员可以增删或调换区块。',
            403,
            undefined,
            true,
          )
        }
        return data
      },
    ],
  },
})
