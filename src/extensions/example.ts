import { defineExtension } from './types'

/**
 * Example extension, disabled by default. Enable it in `./index.ts` to get:
 *  - a "Price range" listing field type
 *  - a "Testimonials" page block
 */
export const exampleExtension = defineExtension({
  name: 'example',
  listingFieldTypes: [
    {
      type: 'priceRange',
      label: { en: 'Price range ($–$$$$)', zh: '价位（$–$$$$）' },
      filterMode: 'equals',
      parse: (raw) =>
        typeof raw === 'string' && /^\${1,4}$/.test(raw)
          ? { ok: true, value: raw }
          : { ok: false, error: 'must be $, $$, $$$ or $$$$' },
      format: (v) => String(v),
    },
  ],
  blocks: [
    {
      slug: 'testimonials',
      labels: { singular: 'Testimonials', plural: 'Testimonials' },
      fields: [
        {
          name: 'items',
          type: 'array',
          fields: [
            { name: 'quote', type: 'textarea', required: true },
            { name: 'author', type: 'text' },
          ],
        },
      ],
    },
  ],
})
