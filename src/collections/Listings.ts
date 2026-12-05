import type { CollectionConfig } from 'payload'
import { adminSees, isAdminField, isLoggedIn, publishedOrLoggedIn } from '@/access'
import { slugField } from '@/fields/slug'
import { branchesRelationField } from './Branches'
import { t } from '@/lib/i18n'
import { sitePath } from '@/lib/site-path'
import { GROUP_DAILY } from '@/lib/admin-groups'
import type { ListingFieldRegistry } from '@/listing-fields/registry'
import type { ListingFieldDefinition } from '@/listing-fields/types'
import { formatErrors, validateListingData } from '@/listing-fields/validate'

/**
 * A product, service or anything else a merchant shows. Custom values live in `attributes`
 * (shared by all languages) and `localizedAttributes` (per-language text).
 */
type Labels = { singular: { en: string; zh: string }; plural: { en: string; zh: string } }

const defaultLabels: Labels = {
  singular: t('Item', '商品/服务'),
  plural: t('Products & services', '商品与服务'),
}

export const createListings = (registry: ListingFieldRegistry, labels: Labels = defaultLabels): CollectionConfig => {
  const inputs = Object.fromEntries(
    [...registry.values()].map((ft) => [ft.type, ft.input ?? 'text']),
  )
  return {
    slug: 'listings',
    labels,
    admin: {
      useAsTitle: 'title',
      group: GROUP_DAILY,
      defaultColumns: ['title', 'listingType', 'featured', 'comingSoon', 'soldOut', '_status', 'updatedAt'],
      // "Preview" button next to Save: opens this entry on the website (once it is published).
      preview: (doc, { locale }) => sitePath(`/listings/${String(doc.slug ?? '')}`, locale),
    },
    versions: { drafts: true },
    access: {
      read: publishedOrLoggedIn,
      create: isLoggedIn,
      update: isLoggedIn,
      delete: isLoggedIn,
    },
    // Order matters on a phone, where the sidebar drops to the very bottom: what owners change
    // most (on sale or not, sold out) comes first; the type comes before the custom fields it
    // decides; site-structure fields sit in the sidebar and only the admin sees them.
    fields: [
      {
        name: 'statusBar',
        type: 'ui',
        admin: { components: { Field: '@/components/admin/ListingStatusBar#ListingStatusBar' } },
      },
      {
        type: 'row',
        fields: [
          {
            name: 'soldOut',
            type: 'checkbox',
            label: t('Sold out / unavailable', '已售罄 / 暂不可约'),
            admin: {
              width: '50%',
              description: t('Still shown, marked as sold out.', '仍然显示，但标为售罄。'),
            },
          },
          {
            name: 'featured',
            type: 'checkbox',
            label: t('Featured', '精选'),
            admin: { width: '50%', description: t('Shown first and in picks.', '优先展示。') },
          },
          {
            name: 'comingSoon',
            type: 'checkbox',
            defaultValue: false,
            label: t('Coming soon', '即将上线'),
            admin: {
              width: '50%',
              description: t(
                'Shown with a "Coming soon" mark. Visitors can filter by it. Untick it when it is available.',
                '显示时带「即将上线」标记，访客可以按它筛选。正式上线后取消勾选。',
              ),
            },
          },
        ],
      },
      {
        name: 'spotlightPanel',
        type: 'ui',
        admin: { components: { Field: '@/components/admin/ListingSpotlightPanel#ListingSpotlightPanel' } },
      },
      { name: 'title', type: 'text', required: true, localized: true, label: t('Title', '标题') },
      {
        name: 'listingType',
        type: 'relationship',
        relationTo: 'listing-types',
        required: true,
        label: t('Type', '类型'),
        admin: { description: t('Pick this first: it decides the fields below (price, size…).', '先选这个：它决定下面要填哪些内容（价格、规格等）。') },
      },
      slugField(),
      {
        name: 'summary',
        type: 'textarea',
        localized: true,
        label: t('Summary', '摘要'),
        maxLength: 300,
      },
      {
        name: 'coverImage',
        type: 'upload',
        relationTo: 'media',
        label: t('Cover image', '封面图'),
      },
      {
        name: 'attributes',
        type: 'json',
        label: t('Custom fields', '自定义字段'),
        admin: {
          components: {
            Field: {
              path: '@/components/admin/AttributesField#AttributesField',
              clientProps: { inputs },
            },
          },
        },
        // Runs on create/update (and draft saves are skipped by Payload when validation is off for drafts).
        validate: async (value, { data, req }) => {
          const typeId = (data as { listingType?: unknown })?.listingType
          const id =
            typeof typeId === 'object' && typeId ? (typeId as { id: string | number }).id : typeId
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
        // Per-language values of custom fields marked "translatable" on the listing type.
        // Edited through the same form as `attributes`; hidden as a separate field.
        name: 'localizedAttributes',
        type: 'json',
        localized: true,
        admin: { hidden: true },
      },
      {
        name: 'gallery',
        type: 'upload',
        relationTo: 'media',
        hasMany: true,
        label: t('Gallery', '图集'),
      },
      {
        name: 'description',
        type: 'richText',
        localized: true,
        label: t('Description', '详细介绍'),
      },
      {
        name: 'categories',
        type: 'relationship',
        relationTo: 'categories',
        hasMany: true,
        label: t('Categories', '分类'),
      },
      { ...branchesRelationField, admin: { ...branchesRelationField.admin, position: undefined } },
      {
        name: 'contactOverride',
        type: 'group',
        label: t('Contact (overrides site default)', '联系方式（覆盖站点默认）'),
        access: { update: isAdminField },
        admin: { position: 'sidebar', condition: adminSees },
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
          const listingType = await req.payload.findByID({
            collection: 'listing-types',
            id,
            depth: 0,
            req,
          })
          const defs = (listingType?.fields ?? []) as ListingFieldDefinition[]
          data.attributes = validateListingData(data.attributes, defs, registry).data
          // Per-language values: only keys of fields marked translatable, cleaned the same way.
          if (data.localizedAttributes !== undefined) {
            const translatable = defs
              .filter((d) => d.translatable)
              .map((d) => ({ ...d, required: false }))
            data.localizedAttributes = validateListingData(
              data.localizedAttributes,
              translatable,
              registry,
            ).data
          }
          return data
        },
      ],
    },
  }
}
