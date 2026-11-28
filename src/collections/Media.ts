import type { CollectionConfig } from 'payload'
import { anyone, isLoggedIn } from '@/access'
import { t } from '@/lib/i18n'

export const Media: CollectionConfig = {
  slug: 'media',
  labels: { singular: t('Media', '媒体'), plural: t('Media', '媒体') },
  admin: { group: t('Content', '内容') },
  access: { read: anyone, create: isLoggedIn, update: isLoggedIn, delete: isLoggedIn },
  fields: [{ name: 'alt', type: 'text', required: true, localized: true, label: t('Alt text', '替代文字') }],
  upload: {
    staticDir: process.env.MEDIA_DIR || 'media',
    imageSizes: [
      { name: 'thumbnail', width: 480, height: 360, position: 'centre' },
      { name: 'card', width: 960, height: 720, position: 'centre' },
      { name: 'hero', width: 1920, height: undefined },
    ],
    adminThumbnail: 'thumbnail',
    mimeTypes: ['image/*'],
  },
}
