import type { CollectionConfig } from 'payload'
import { isLoggedIn, publishedOrLoggedIn } from '@/access'
import { slugField } from '@/fields/slug'
import { t } from '@/lib/i18n'
import type { ListingFieldRegistry } from '@/listing-fields/registry'
import type { ListingFieldDefinition } from '@/listing-fields/types'
import { formatErrors, validateListingData } from '@/listing-fields/validate'

/** A product, service or anything else a merchant shows. Custom values live in `data`. */
export const createListings = (registry: ListingFieldRegistry): CollectionConfig => ({
  slug: 'listings',
  labels: { singular: t('Listing', '条目'), plural: t('Listings', '条目') },
  admin: {
    useAsTitle: 'title',
    group: t('Catalog', '目录'),
    defaultColumns: ['title', 'listingType', 'featured', '_status', 'updatedAt'],
  },
  versions: { drafts: true },
  access: { read: publishedOrLoggedIn, create: isLoggedIn, update: isLoggedIn, delete: isLoggedIn },
  fields: [
    { name: 'title', type: 'text', required: true, label: t('Title', '标题') },
    slugField(),
    {
      name: 'listingType',
      type: 'relationship',
      relationTo: 'listing-types',
      required: true,
      label: t('Type', '类型'),
      admin: { position: 'sidebar' },
    },
    {
      name: 'categories',
      type: 'relationship',
      relationTo: 'categories',
      hasMany: true,
      label: t('Categories', '分类'),
      admin: { position: 'sidebar' },
    },
    { name: 'featured', type: 'checkbox', label: t('Featured', '精选'), admin: { position: 'sidebar' } },
    { name: 'summary', type: 'textarea', label: t('Summary', '摘要'), maxLength: 300 },
    { name: 'coverImage', type: 'upload', relationTo: 'media', label: t('Cover image', '封面图') },
    { name: 'gallery', type: 'upload', relationTo: 'media', hasMany: true, label: t('Gallery', '图集') },
    { name: 'description', type: 'richText', label: t('Description', '详细介绍') },
    {
      name: 'attributes',
      type: 'json',
      label: t('Custom fields', '自定义字段'),
      admin: {
        description: t(
          'Values for the fields defined on the listing type, e.g. {"bedrooms": 3}. A form editor will replace this box.',
          '对应条目类型中定义的字段，例如 {"bedrooms": 3}。后续会用表单编辑器替换此输入框。',
        ),
      },
      // Runs on create/update (and draft saves are skipped by Payload when validation is off for drafts).
      validate: async (value, { data, req }) => {
        const typeId = (data as { listingType?: unknown })?.listingType
        const id = typeof typeId === 'object' && typeId ? (typeId as { id: string | number }).id : typeId
        if (!id) return true
        const listingType = await req.payload.findByID({
          collection: 'listing-types',
          id: id as string | number,
          depth: 0,
          req,
        })
        const defs = (listingType?.fields ?? []) as ListingFieldDefinition[]
        const { errors } = validateListingData(value, defs, registry)
        return Object.keys(errors).length ? formatErrors(errors) : true
      },
    },
    {
      name: 'contactOverride',
      type: 'group',
      label: t('Contact (overrides site default)', '联系方式（覆盖站点默认）'),
      admin: { position: 'sidebar' },
      fields: [
        { name: 'email', type: 'email', label: t('Email', '邮箱') },
        { name: 'phone', type: 'text', label: t('Phone', '电话') },
      ],
    },
  ],
  hooks: {
    beforeChange: [
      // Store the cleaned/coerced values (e.g. "3" -> 3, unknown keys dropped).
      async ({ data, req }) => {
        const typeId = data?.listingType
        const id = typeof typeId === 'object' && typeId ? typeId.id : typeId
        if (!id) return data
        const listingType = await req.payload.findByID({ collection: 'listing-types', id, depth: 0, req })
        data.attributes = validateListingData(data.attributes, (listingType?.fields ?? []) as ListingFieldDefinition[], registry).data
        return data
      },
    ],
  },
})
