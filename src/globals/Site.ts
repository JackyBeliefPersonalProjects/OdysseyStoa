import type { Field, GlobalConfig } from 'payload'
import { adminSees, anyone, isAdminField, isLoggedIn } from '@/access'
import { DEFAULT_LOCALE, LOCALE_META, SUPPORTED_LOCALES } from '@/i18n/config'
import { CONTACT_CHANNEL_TYPES, CONTACT_PLACEMENTS } from '@/lib/contact-channels'
import { t } from '@/lib/i18n'
import { GROUP_SHOP } from '@/lib/admin-groups'
import type { ThemeManifest } from '@/themes/manifest'

const DAYS = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'] as const
const dayLabels: Record<(typeof DAYS)[number], [string, string]> = {
  Mo: ['Mon', '周一'],
  Tu: ['Tue', '周二'],
  We: ['Wed', '周三'],
  Th: ['Thu', '周四'],
  Fr: ['Fri', '周五'],
  Sa: ['Sat', '周六'],
  Su: ['Sun', '周日'],
}

const channelLabels: Record<(typeof CONTACT_CHANNEL_TYPES)[number], string> = {
  whatsapp: 'WhatsApp',
  telegram: 'Telegram',
  wechat: 'WeChat 微信',
  line: 'LINE',
  kakaotalk: 'KakaoTalk',
  phone: 'Phone 电话',
  sms: 'SMS 短信',
  email: 'Email 邮箱',
  instagram: 'Instagram',
  facebook: 'Facebook',
  tiktok: 'TikTok',
  xiaohongshu: 'Xiaohongshu 小红书',
  youtube: 'YouTube',
  x: 'X (Twitter)',
  maps: 'Map / directions 地图导航',
  website: 'Website 网站',
}

/** One-tap contact buttons (WhatsApp, WeChat…). Used by Site settings and by each branch. */
export const contactChannelsField = (): Field => ({
  name: 'contactChannels',
  type: 'array',
  label: t('Contact buttons', '联系按钮'),
  labels: { singular: t('Channel', '渠道'), plural: t('Channels', '渠道') },
  admin: {
    // Folded by default, each row titled "WhatsApp · +1 212…": the list stays short on a phone.
    initCollapsed: true,
    components: { RowLabel: '@/components/admin/SummaryRowLabel#SummaryRowLabel' },
    description: t(
      'Shown as one-tap buttons. WhatsApp: phone number with country code. Telegram: username. WeChat: your WeChat ID, plus a QR code image.',
      '显示为一键联系按钮。WhatsApp 填带国家区号的手机号；Telegram 填用户名；微信填微信号，并上传二维码图片。',
    ),
  },
  fields: [
    {
      type: 'row',
      fields: [
        {
          name: 'type',
          type: 'select',
          required: true,
          label: t('Channel', '渠道'),
          options: CONTACT_CHANNEL_TYPES.map((c) => ({ label: channelLabels[c], value: c })),
        },
        { name: 'value', type: 'text', required: true, label: t('Number, username or link', '号码、用户名或链接') },
      ],
    },
    { name: 'label', type: 'text', localized: true, label: t('Button text (optional)', '按钮文字（可选）') },
    {
      name: 'qrCode',
      type: 'upload',
      relationTo: 'media',
      label: t('QR code image', '二维码图片'),
      admin: { condition: (_, s) => ['wechat', 'line', 'kakaotalk', 'whatsapp'].includes(s?.type) },
    },
    {
      name: 'placements',
      type: 'select',
      hasMany: true,
      defaultValue: ['footer', 'listing'],
      label: t('Show in', '显示位置'),
      options: CONTACT_PLACEMENTS.map((p) => ({
        value: p,
        label: { header: t('Header', '页头'), footer: t('Footer', '页脚'), listing: t('Listing pages', '条目详情页') }[p],
      })),
    },
  ],
})

/** A time picker for the opening hours (stored as "HH:MM" text, as before). */
const TIME_FIELD = '@/components/admin/TimeField#TimeField'

/** Address, coordinates, time zone and opening hours. Used by Site settings and by each branch. */
export const businessField = (label: false | Record<string, string> = false): Field =>
  ({ ...{
  name: 'business',
  type: 'group',
  label: false,
  fields: [
    {
      type: 'row',
      fields: [
        { name: 'streetAddress', type: 'text', label: t('Street address', '街道地址') },
        { name: 'locality', type: 'text', label: t('City / neighborhood', '城市/街区'), defaultValue: 'New York' },
      ],
    },
    {
      type: 'row',
      fields: [
        { name: 'region', type: 'text', label: t('State', '州'), defaultValue: 'NY' },
        { name: 'postalCode', type: 'text', label: t('ZIP code', '邮编') },
        { name: 'country', type: 'text', label: t('Country', '国家'), defaultValue: 'US', admin: { condition: adminSees } },
      ],
    },
    // Search-engine details (map position, price range, time zone…) are set once by the site
    // builder: shown to admins only, so shop owners see just the address and the hours.
    {
      type: 'row',
      admin: { condition: adminSees },
      fields: [
        { name: 'latitude', type: 'number', label: t('Latitude', '纬度') },
        { name: 'longitude', type: 'number', label: t('Longitude', '经度') },
        { name: 'priceRange', type: 'text', label: t('Price range, e.g. $$', '价位，例如 $$') },
      ],
    },
    {
      name: 'serviceArea',
      type: 'text',
      label: t('Service area (for home visits)', '服务区域（上门服务）'),
      admin: { condition: adminSees, description: t('e.g. Queens, Brooklyn, Manhattan', '例如 Queens, Brooklyn, Manhattan') },
    },
    {
      name: 'timeZone',
      type: 'text',
      defaultValue: 'America/New_York',
      label: t('Time zone', '时区'),
      admin: {
        condition: adminSees,
        description: t('Used for "Open now". IANA name, e.g. America/New_York', '用于显示「营业中」。IANA 名称，例如 America/New_York'),
      },
    },
    {
      name: 'openingHours',
      type: 'array',
      label: t('Opening hours', '营业时间'),
      labels: { singular: t('Time slot', '时段'), plural: t('Time slots', '时段') },
      admin: { components: { RowLabel: '@/components/admin/SummaryRowLabel#SummaryRowLabel' } },
      fields: [
        {
          type: 'row',
          fields: [
            {
              name: 'days',
              type: 'select',
              hasMany: true,
              required: true,
              label: t('Days', '星期'),
              options: DAYS.map((d) => ({ value: d, label: t(...dayLabels[d]) })),
            },
            { name: 'opens', type: 'text', required: true, label: t('Opens', '开门'), validate: hhmm, admin: { components: { Field: TIME_FIELD } } },
            { name: 'closes', type: 'text', required: true, label: t('Closes', '关门'), validate: hhmm, admin: { components: { Field: TIME_FIELD } } },
          ],
        },
      ],
    },
  ],
}, label }) as Field

/**
 * Site-wide settings. One site per deployment ("one instance per client"), so this is a global.
 */
export const createSite = (themes: ThemeManifest[], defaultTheme?: string): GlobalConfig => ({
  slug: 'site',
  label: t('Site settings', '站点设置'),
  admin: { group: GROUP_SHOP, preview: () => '/' },
  // Shop owners edit name, contact, hours and footer; languages, look, menu, web address and SEO
  // defaults stay with the admin (hidden from owners and locked on the server).
  access: { read: anyone, update: isLoggedIn },
  fields: [
    {
      type: 'tabs',
      tabs: [
        {
          // First tab: what a shop owner changes most. Phone, contact buttons, address and hours
          // used to sit on two tabs ("Contact" and "Business info").
          label: t('Contact & hours', '联系方式与营业时间'),
          description: t(
            'How visitors reach you and when you are open. Keep the address the same as on Google Maps.',
            '访客怎么联系你、什么时候营业。地址请和 Google 地图上的保持一致。',
          ),
          fields: [
            {
              type: 'row',
              fields: [
                { name: 'phone', type: 'text', label: t('Phone', '电话') },
                { name: 'email', type: 'email', label: t('Public email', '公开邮箱') },
              ],
            },
            // Address and hours before the (longer) list of contact buttons.
            businessField(t('Address and opening hours', '地址和营业时间')),
            contactChannelsField(),
            {
              name: 'address',
              type: 'textarea',
              label: t('Address line in the footer (optional)', '页脚显示的地址（可选）'),
              admin: { condition: adminSees },
            },
            {
              name: 'inquiryRecipients',
              type: 'text',
              label: t('Send new inquiries to', '新询盘通知邮箱'),
              admin: {
                condition: adminSees,
                description: t('Comma-separated emails. Requires SMTP settings.', '多个邮箱用逗号分隔，需要配置 SMTP。'),
              },
            },
          ],
        },
        {
          label: t('Name & logo', '站名与 Logo'),
          fields: [
            { name: 'name', type: 'text', required: true, localized: true, defaultValue: 'My Business', label: t('Site name', '站点名称') },
            { name: 'tagline', type: 'text', localized: true, label: t('Tagline', '标语') },
            { name: 'logo', type: 'upload', relationTo: 'media', label: t('Logo', 'Logo') },
            { name: 'footerText', type: 'textarea', localized: true, label: t('Footer text', '页脚文字') },
            {
              name: 'siteUrl',
              type: 'text',
              access: { update: isAdminField },
              label: t('Public URL', '站点网址'),
              admin: {
                condition: adminSees,
                description: t('Used for sitemap and social cards. Falls back to PUBLIC_URL.', '用于 sitemap 和社交分享卡片，留空则使用 PUBLIC_URL。'),
              },
            },
          ],
        },
        {
          label: t('Languages', '语言'),
          admin: { condition: adminSees },
          description: t(
            `The main language (${LOCALE_META[DEFAULT_LOCALE].label}) is set when the site is deployed (DEFAULT_LOCALE). Pick the other languages visitors can switch to.`,
            `主语言（${LOCALE_META[DEFAULT_LOCALE].label}）在部署时设定（DEFAULT_LOCALE）。在这里选择访客还可以切换的其他语言。`,
          ),
          fields: [
            {
              // Not "locales": that name is reserved by Payload's localization tables.
              name: 'languages',
              type: 'select',
              hasMany: true,
              label: t('Other languages', '其他语言'),
              options: SUPPORTED_LOCALES.filter((l) => l !== DEFAULT_LOCALE).map((l) => ({ label: LOCALE_META[l].label, value: l })),
            },
          ].map(adminOnly),
        },
        {
          label: t('Appearance', '外观'),
          admin: { condition: adminSees },
          fields: [
            {
              name: 'theme',
              type: 'select',
              required: true,
              defaultValue: defaultTheme ?? themes[0]?.id,
              options: themes.map((th) => ({ label: th.label, value: th.id })),
              label: t('Theme', '主题'),
            },
            {
              name: 'accentColor',
              type: 'text',
              label: t('Accent color', '强调色'),
              admin: { description: t('Hex value, e.g. #1f4d3a', '十六进制颜色，例如 #1f4d3a') },
              validate: (v: unknown) => !v || /^#[0-9a-fA-F]{6}$/.test(String(v)) || 'Use a hex color like #1f4d3a',
            },
            {
              name: 'navigation',
              type: 'array',
              label: t('Main menu', '主导航'),
              fields: [
                {
                  type: 'row',
                  fields: [
                    { name: 'label', type: 'text', required: true, localized: true, label: t('Label', '文字') },
                    { name: 'href', type: 'text', required: true, label: t('Link', '链接') },
                  ],
                },
              ],
            },
          ].map(adminOnly),
        },
        {
          label: t('SEO', 'SEO'),
          admin: { condition: adminSees },
          fields: [
            { name: 'metaTitle', type: 'text', localized: true, label: t('Default title', '默认标题') },
            { name: 'metaDescription', type: 'textarea', localized: true, label: t('Default description', '默认描述') },
            { name: 'ogImage', type: 'upload', relationTo: 'media', label: t('Default social image', '默认分享图') },
          ].map(adminOnly),
        },
      ],
    },
  ],
})

/** Locks a field to admins on the server (its tab is hidden from shop owners in the admin). */
function adminOnly(field: object): Field {
  const access = (field as { access?: object }).access
  return { ...field, access: { ...access, update: isAdminField } } as Field
}

function hhmm(v: unknown) {
  return typeof v === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(v) ? true : 'Use 24-hour HH:MM, e.g. 09:30'
}
