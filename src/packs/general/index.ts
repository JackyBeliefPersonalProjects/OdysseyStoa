import { definePack } from '../types'
import { generalSeed } from './seed'

/** Fallback pack for any small business: the built-in Classic and Midnight themes. */
export const generalPack = definePack({
  id: 'general',
  label: { en: 'General business', zh: '通用商家' },
  description: { en: 'Products or services with inquiries.', zh: '展示商品或服务并接收询盘。' },
  defaultTheme: 'classic',
  suggestedLocales: ['zh-Hant', 'es'],
  seed: generalSeed,
  schemaOrg: { business: 'Store', listing: { products: 'Product' } },
})
