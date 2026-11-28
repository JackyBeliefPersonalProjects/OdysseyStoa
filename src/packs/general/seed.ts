import type { ContentBundle } from '@/portability/types'

const rich = (text: string) => ({
  root: {
    type: 'root',
    format: '',
    indent: 0,
    version: 1,
    direction: 'ltr',
    children: [
      {
        type: 'paragraph',
        format: '',
        indent: 0,
        version: 1,
        direction: 'ltr',
        textFormat: 0,
        children: [{ type: 'text', text, format: 0, style: '', mode: 'normal', detail: 0, version: 1 }],
      },
    ],
  },
})

/** Starter content for the general pack: a small shop with one listing type. */
export const generalSeed: ContentBundle = {
  format: 'odysseystoa-content',
  version: 1,
  pack: 'general',
  defaultLocale: 'en',
  globals: {
    site: {
      name: { en: 'Odyssey Goods', 'zh-Hant': '奧德賽好物', es: 'Odyssey Goods' },
      tagline: {
        en: 'Small-batch goods, made with care in New York.',
        'zh-Hant': '紐約手作小批量好物。',
        es: 'Productos artesanales hechos en Nueva York.',
      },
      languages: ['zh-Hant', 'es'],
      navigation: [
        { label: { en: 'Browse', 'zh-Hant': '瀏覽', es: 'Explorar' }, href: '/listings' },
        { label: { en: 'Contact', 'zh-Hant': '聯絡', es: 'Contacto' }, href: '/contact' },
      ],
      contactChannels: [
        { type: 'whatsapp', value: '+1 212 555 0100', placements: ['header', 'footer', 'listing'] },
        { type: 'phone', value: '+1 212 555 0100', placements: ['footer', 'listing'] },
        { type: 'email', value: 'hello@example.com', placements: ['footer'] },
      ],
      business: { locality: 'New York', region: 'NY', country: 'US', priceRange: '$$' },
    },
  },
  collections: {
    'listing-types': [
      {
        id: 'type-product',
        title: { en: 'Product', 'zh-Hant': '商品', es: 'Producto' },
        slug: 'products',
        pluralLabel: { en: 'Our products', 'zh-Hant': '我們的商品', es: 'Nuestros productos' },
        fields: [
          { name: 'price', label: { en: 'Price', 'zh-Hant': '價格', es: 'Precio' }, type: 'number', unit: 'USD', showInCard: true },
          {
            name: 'material',
            label: { en: 'Material', 'zh-Hant': '材質', es: 'Material' },
            type: 'select',
            filterable: true,
            showInCard: true,
            options: [
              { label: { en: 'Ceramic', 'zh-Hant': '陶瓷', es: 'Cerámica' }, value: 'ceramic' },
              { label: { en: 'Wood', 'zh-Hant': '木', es: 'Madera' }, value: 'wood' },
              { label: { en: 'Linen', 'zh-Hant': '亞麻', es: 'Lino' }, value: 'linen' },
            ],
          },
          { name: 'inStock', label: { en: 'In stock', 'zh-Hant': '現貨', es: 'Disponible' }, type: 'boolean', filterable: true },
          {
            name: 'care',
            label: { en: 'Care', 'zh-Hant': '保養方式', es: 'Cuidado' },
            type: 'text',
            translatable: true,
          },
        ],
      },
    ],
    categories: [
      { id: 'cat-home', title: { en: 'Home', 'zh-Hant': '居家', es: 'Hogar' }, slug: 'home-goods', order: 1 },
      { id: 'cat-kitchen', title: { en: 'Kitchen', 'zh-Hant': '廚房', es: 'Cocina' }, slug: 'kitchen', order: 2, parent: 'cat-home' },
    ],
    listings: [
      {
        id: 'l-mug',
        _status: 'published',
        title: { en: 'Stoneware mug', 'zh-Hant': '石器馬克杯', es: 'Taza de gres' },
        slug: 'stoneware-mug',
        listingType: 'type-product',
        categories: ['cat-kitchen'],
        featured: true,
        summary: {
          en: 'Hand-thrown, 12 oz, dishwasher safe.',
          'zh-Hant': '手拉坯，12 盎司，可用洗碗機。',
          es: 'Hecha a mano, 12 oz, apta para lavavajillas.',
        },
        description: { en: rich('Each mug is thrown by hand in our Brooklyn studio.') },
        attributes: { price: 28, material: 'ceramic', inStock: true, care: 'Dishwasher safe.' },
        localizedAttributes: { 'zh-Hant': { care: '可用洗碗機清洗。' }, es: { care: 'Apta para lavavajillas.' } },
      },
      {
        id: 'l-board',
        _status: 'published',
        title: { en: 'Walnut serving board', 'zh-Hant': '胡桃木餐板', es: 'Tabla de nogal' },
        slug: 'walnut-serving-board',
        listingType: 'type-product',
        categories: ['cat-kitchen'],
        summary: { en: 'Solid walnut, oiled finish.', 'zh-Hant': '實心胡桃木，油蠟塗裝。', es: 'Nogal macizo, acabado al aceite.' },
        attributes: { price: 64, material: 'wood', inStock: true, care: 'Hand wash, oil monthly.' },
      },
      {
        id: 'l-throw',
        _status: 'published',
        title: { en: 'Linen throw', 'zh-Hant': '亞麻毯', es: 'Manta de lino' },
        slug: 'linen-throw',
        listingType: 'type-product',
        categories: ['cat-home'],
        summary: { en: 'Stonewashed European linen.', 'zh-Hant': '水洗歐洲亞麻。', es: 'Lino europeo lavado a la piedra.' },
        attributes: { price: 120, material: 'linen', inStock: false },
      },
    ],
    spotlights: [
      {
        id: 's-mug',
        internalName: 'New: stoneware mug',
        listing: 'l-mug',
        badge: { en: 'New', 'zh-Hant': '新品', es: 'Nuevo' },
        order: 1,
        active: true,
      },
    ],
    pages: [
      {
        id: 'p-home',
        _status: 'published',
        title: { en: 'Home', 'zh-Hant': '首頁', es: 'Inicio' },
        slug: 'home',
        layout: [
          {
            blockType: 'hero',
            heading: { en: 'Made by hand in New York', 'zh-Hant': '紐約手工製作', es: 'Hecho a mano en Nueva York' },
            subheading: {
              en: 'Ceramics, wood and linen for everyday use.',
              'zh-Hant': '日常使用的陶瓷、木器與亞麻。',
              es: 'Cerámica, madera y lino para el día a día.',
            },
            ctaLabel: { en: 'Browse', 'zh-Hant': '瀏覽商品', es: 'Explorar' },
            ctaHref: '/listings',
          },
          { blockType: 'spotlight', heading: { en: 'This month', 'zh-Hant': '本月推薦', es: 'Este mes' }, limit: 3, fillWithFeatured: true },
          { blockType: 'listingGrid', heading: { en: 'All products', 'zh-Hant': '全部商品', es: 'Todos los productos' }, limit: 6 },
        ],
      },
      {
        id: 'p-contact',
        _status: 'published',
        title: { en: 'Contact', 'zh-Hant': '聯絡我們', es: 'Contacto' },
        slug: 'contact',
        layout: [
          { blockType: 'contactButtons', heading: { en: 'Message us', 'zh-Hant': '傳訊息給我們', es: 'Escríbenos' } },
          { blockType: 'contactForm' },
        ],
      },
    ],
  },
}
