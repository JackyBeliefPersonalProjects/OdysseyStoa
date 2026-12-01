import type { CollectionConfig } from 'payload'
import { anyone, isLoggedIn } from '@/access'
import { t } from '@/lib/i18n'
import { GROUP_MORE } from '@/lib/admin-groups'

export const UPLOAD_MIME_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/avif', 'image/gif'] as const

export const MAX_UPLOAD_BYTES = 15 * 1024 * 1024

export const Media: CollectionConfig = {
  slug: 'media',
  labels: { singular: t('Media', '媒体'), plural: t('Media', '媒体') },
  admin: { group: GROUP_MORE },
  access: { read: anyone, create: isLoggedIn, update: isLoggedIn, delete: isLoggedIn },
  fields: [
    {
      name: 'alt',
      type: 'text',
      localized: true,
      label: t('Short description (optional)', '图片说明（可选）'),
      admin: {
        description: t(
          'Read aloud to blind visitors and used by Google. Left empty, the file name is used.',
          '供视障访客的读屏软件和 Google 使用。留空则自动用文件名。',
        ),
      },
    },
  ],
  hooks: {
    // Owners upload from their phone and skip this; fill it from the file name instead.
    beforeChange: [
      ({ data, req, operation, originalDoc }) => {
        if (typeof data.alt === 'string' && data.alt.trim()) return data
        // On update, only when the owner cleared it; a partial update leaves it alone.
        if (operation === 'update' && !('alt' in data)) return data
        const file = data.filename ?? originalDoc?.filename ?? req.file?.name ?? ''
        data.alt = altFromFilename(String(file))
        return data
      },
    ],
  },
  upload: {
    staticDir: process.env.MEDIA_DIR || 'media',
    imageSizes: [
      { name: 'thumbnail', width: 480, height: 360, position: 'centre' },
      { name: 'card', width: 960, height: 720, position: 'centre' },
      { name: 'hero', width: 1920, height: undefined },
    ],
    adminThumbnail: 'thumbnail',
    // Raster images only: an SVG can carry scripts and would run on the site's own domain.
    mimeTypes: [...UPLOAD_MIME_TYPES],
    // Re-encode the original too, so it loses its metadata: phone photos carry EXIF with the GPS
    // position where they were taken (on a dating site, often someone's home). Payload drops the
    // metadata whenever it processes a file, and setting resizeOptions makes it process the original.
    // Very large photos are also scaled down to 2560 px on the long side.
    resizeOptions: { width: 2560, height: 2560, fit: 'inside', withoutEnlargement: true },
  },
}

/** "IMG_2041.jpg" -> "IMG 2041", "harbour-latte.webp" -> "harbour latte". */
export const altFromFilename = (name: string) =>
  name
    .replace(/\.[a-z0-9]+$/i, '')
    .replace(/[-_]+/g, ' ')
    .trim() || 'Image'
