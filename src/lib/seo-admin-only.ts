import type { Field, Plugin } from 'payload'
import { adminSees } from '@/access'

/**
 * The SEO plugin adds a "meta" group (title, description, image) with red "missing" warnings.
 * The site already falls back to the title and summary, so shop owners do not need it: move it
 * to the sidebar and show it to admins only. Must run after `seoPlugin`.
 */
export const seoForAdminsOnly: Plugin = (config) => ({
  ...config,
  collections: config.collections?.map((collection) => ({
    ...collection,
    fields: collection.fields.map((field: Field) =>
      'name' in field && field.name === 'meta' && field.type === 'group'
        ? { ...field, admin: { ...field.admin, position: 'sidebar' as const, condition: adminSees } }
        : field,
    ),
  })),
})
