import type { CollectionConfig } from 'payload'
import { anyone, hiddenFromOwner, isAdmin } from '@/access'
import { slugField } from '@/fields/slug'
import { t } from '@/lib/i18n'
import { GROUP_MORE } from '@/lib/admin-groups'
import type { ListingFieldRegistry } from '@/listing-fields/registry'

/**
 * A merchant-defined kind of listing ("Product", "Service", "Property", "Menu item"…),
 * with its own custom fields. Built from the field-type registry so extensions can add types.
 */
export const createListingTypes = (registry: ListingFieldRegistry): CollectionConfig => {
  const typeOptions = [...registry.values()].map((ft) => ({ label: ft.label, value: ft.type }))
  const optionTypes = [...registry.values()].filter((ft) => ft.hasOptions).map((ft) => ft.type)
  const translatableTypes = [...registry.values()].filter((ft) => ft.translatable).map((ft) => ft.type)

  return {
    slug: 'listing-types',
    labels: { singular: t('Listing type', '条目类型'), plural: t('Listing types', '条目类型') },
    admin: {
      useAsTitle: 'title',
      group: GROUP_MORE,
      hidden: hiddenFromOwner,
      description: t(
        'Define what you list (products, services, properties…) and the custom fields each one has.',
        '定义你要展示的内容类型（商品、服务、房源……）以及每种类型的自定义字段。',
      ),
    },
    access: { read: anyone, create: isAdmin, update: isAdmin, delete: isAdmin },
    fields: [
      { name: 'title', type: 'text', required: true, localized: true, label: t('Name', '名称') },
      slugField(),
      {
        name: 'pluralLabel',
        type: 'text',
        localized: true,
        label: t('Plural label (public)', '复数名称（前台显示）'),
        admin: { description: t('e.g. "Our Services"', '例如 "Our Services"') },
      },
      {
        name: 'fields',
        type: 'array',
        label: t('Custom fields', '自定义字段'),
        labels: { singular: t('Field', '字段'), plural: t('Fields', '字段') },
        admin: {
          initCollapsed: true,
          components: { RowLabel: '@/components/admin/FieldRowLabel#FieldRowLabel' },
        },
        validate: (rows: unknown) => {
          if (!Array.isArray(rows)) return true
          const names = rows.map((r) => (r as { name?: string }).name)
          const dup = names.find((n, i) => n && names.indexOf(n) !== i)
          return dup ? `Field key "${dup}" is used twice` : true
        },
        fields: [
          {
            type: 'row',
            fields: [
              { name: 'label', type: 'text', required: true, localized: true, label: t('Label', '显示名称') },
              {
                name: 'name',
                type: 'text',
                required: true,
                label: t('Key', '字段键'),
                admin: { description: t('Letters and numbers, e.g. "bedrooms"', '字母和数字，例如 "bedrooms"') },
                validate: (v: unknown) =>
                  typeof v === 'string' && /^[a-zA-Z][a-zA-Z0-9_]*$/.test(v)
                    ? true
                    : 'Use letters, numbers and _ and start with a letter',
              },
              { name: 'type', type: 'select', required: true, defaultValue: 'text', options: typeOptions, label: t('Type', '类型') },
            ],
          },
          {
            type: 'row',
            fields: [
              { name: 'required', type: 'checkbox', label: t('Required', '必填') },
              { name: 'filterable', type: 'checkbox', label: t('Filterable', '可筛选') },
              { name: 'showInCard', type: 'checkbox', label: t('Show on cards', '在卡片上显示') },
              {
                name: 'translatable',
                type: 'checkbox',
                label: t('Different per language', '各语言分别填写'),
                admin: { condition: (_, s) => translatableTypes.includes(s?.type) },
              },
            ],
          },
          { name: 'unit', type: 'text', label: t('Unit (numbers)', '单位（数字）'), admin: { condition: (_, s) => s?.type === 'number' } },
          { name: 'helpText', type: 'text', localized: true, label: t('Help text', '说明文字') },
          {
            name: 'options',
            type: 'array',
            label: t('Options', '选项'),
            admin: { condition: (_, s) => optionTypes.includes(s?.type) },
            fields: [
              {
                type: 'row',
                fields: [
                  { name: 'label', type: 'text', required: true, localized: true, label: t('Label', '显示名称') },
                  { name: 'value', type: 'text', required: true, label: t('Value', '值') },
                ],
              },
            ],
          },
        ],
      },
    ],
  }
}
