import { definePack } from '../types'
import { coffeeMessages } from './messages'
import { coffeeSeed } from './seed'

/**
 * Coffee shop / roastery: beans with roast level and tasting notes, collectibles (with an
 * "officially licensed" flag), and a drinks menu. Headline area: new beans of the month, a
 * limited figure with a countdown, the owner's pick.
 */
export const coffeePack = definePack({
  id: 'coffee',
  label: { en: 'Coffee shop', zh: '咖啡店' },
  description: {
    en: 'Roastery or café: beans, drinks menu, merch and collectibles, opening hours.',
    zh: '烘焙坊或咖啡馆：咖啡豆、饮品菜单、周边和公仔、营业时间。',
  },
  themes: [
    { id: 'roastery', label: { en: 'Roastery (warm, hand-made)', zh: '烘焙坊（温暖手作）' } },
    { id: 'harbour', label: { en: 'Harbour (Hong Kong night, neon)', zh: '港夜（香港夜色霓虹）' } },
    { id: 'cedar', label: { en: 'Cedar (Vancouver, forest and mountains)', zh: '雪松（温哥华山林）' } },
  ],
  defaultTheme: 'roastery',
  listingLabels: { singular: { en: 'Product', zh: '商品' }, plural: { en: 'Products', zh: '商品' } },
  suggestedLocales: ['zh-Hant', 'es'],
  messages: coffeeMessages,
  seed: coffeeSeed,
  seedMediaDir: 'public/packs/coffee',
  schemaOrg: { business: 'CafeOrCoffeeShop', listing: { beans: 'Product', merch: 'Product', drinks: 'MenuItem' } },
})
