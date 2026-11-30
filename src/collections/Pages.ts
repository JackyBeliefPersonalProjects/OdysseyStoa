import type { Block, CollectionConfig } from 'payload'
import { hiddenFromOwner, isLoggedIn, publishedOrLoggedIn } from '@/access'
import { slugField } from '@/fields/slug'
import { t } from '@/lib/i18n'
import { GROUP_MORE } from '@/lib/admin-groups'

/** Static pages built from blocks. The page with slug "home" is the homepage. */
export const createPages = (blocks: Block[]): CollectionConfig => ({
  slug: 'pages',
  labels: { singular: t('Page', '页面'), plural: t('Pages', '页面') },
  admin: {
    useAsTitle: 'title',
    group: GROUP_MORE,
    hidden: hiddenFromOwner,
    defaultColumns: ['title', 'slug', '_status', 'updatedAt'],
    description: t('The page with slug "home" is used as the homepage.', 'URL 别名为 "home" 的页面会作为首页。'),
  },
  versions: { drafts: true },
  access: { read: publishedOrLoggedIn, create: isLoggedIn, update: isLoggedIn, delete: isLoggedIn },
  fields: [
    { name: 'title', type: 'text', required: true, localized: true, label: t('Title', '标题') },
    slugField(),
    { name: 'layout', type: 'blocks', blocks, label: t('Sections', '页面区块') },
  ],
})
