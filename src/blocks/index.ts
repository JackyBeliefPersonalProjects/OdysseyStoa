import type { Block } from 'payload'
import { t } from '@/lib/i18n'

const linkFields = (prefix: string) => [
  { name: `${prefix}Label`, type: 'text' as const, localized: true, label: t('Button label', '按钮文字') },
  { name: `${prefix}Href`, type: 'text' as const, label: t('Button link', '按钮链接') },
]

export const HeroBlock: Block = {
  slug: 'hero',
  labels: { singular: t('Top banner: big picture and headline', '顶部大图和标语'), plural: t('Top banners', '顶部大图和标语') },
  fields: [
    { name: 'heading', type: 'text', required: true, label: t('Heading', '标题'), localized: true },
    { name: 'subheading', type: 'textarea', label: t('Subheading', '副标题'), localized: true },
    { name: 'image', type: 'upload', relationTo: 'media', label: t('Background image', '背景图') },
    ...linkFields('cta'),
  ],
}

export const ContentBlock: Block = {
  slug: 'content',
  labels: { singular: t('Text section', '一段文字'), plural: t('Text sections', '文字段落') },
  fields: [{ name: 'body', type: 'richText', required: true, label: t('Content', '内容'), localized: true }],
}

export const ListingGridBlock: Block = {
  slug: 'listingGrid',
  labels: { singular: t('Row of your items (filled in automatically)', '商品/会员列表（自动显示）'), plural: t('Rows of items', '商品/会员列表') },
  fields: [
    { name: 'heading', type: 'text', label: t('Heading', '标题'), localized: true },
    { name: 'listingType', type: 'relationship', relationTo: 'listing-types', label: t('Listing type', '类型') },
    { name: 'category', type: 'relationship', relationTo: 'categories', label: t('Category', '分类') },
    { name: 'featuredOnly', type: 'checkbox', label: t('Featured only', '仅精选') },
    { name: 'limit', type: 'number', defaultValue: 6, min: 1, max: 48, label: t('How many', '数量') },
  ],
}

export const CallToActionBlock: Block = {
  slug: 'cta',
  labels: { singular: t('Closing line with a button', '结尾的一句话和按钮'), plural: t('Closing lines', '结尾的一句话和按钮') },
  fields: [
    { name: 'heading', type: 'text', required: true, label: t('Heading', '标题'), localized: true },
    { name: 'text', type: 'textarea', label: t('Text', '文字'), localized: true },
    ...linkFields('button'),
  ],
}

export const ContactFormBlock: Block = {
  slug: 'contactForm',
  labels: { singular: t('Message form', '留言表单'), plural: t('Message forms', '留言表单') },
  fields: [
    { name: 'heading', type: 'text', localized: true, label: t('Heading (optional)', '标题（可选）') },
    { name: 'intro', type: 'textarea', label: t('Intro', '说明'), localized: true },
  ],
}

/** Address, opening hours with an "open now" status, and a directions link (from Site → Business info). */
export const VisitBlock: Block = {
  slug: 'visit',
  labels: { singular: t('Visit us (address and hours)', '到店信息（地址和营业时间）'), plural: t('Visit us', '到店信息') },
  fields: [
    { name: 'heading', type: 'text', localized: true, label: t('Heading (optional)', '标题（可选）') },
    { name: 'note', type: 'textarea', localized: true, label: t('Note, e.g. parking or holiday hours', '备注，例如停车或节假日营业时间') },
  ],
}

/** The "headline" area: current Spotlight entries, styled by the active theme. */
export const SpotlightBlock: Block = {
  slug: 'spotlight',
  labels: { singular: t('Headline picks (chosen under "Spotlights")', '头条推荐区（内容在「头条推荐」里选）'), plural: t('Headline picks', '头条推荐区') },
  fields: [
    { name: 'heading', type: 'text', localized: true, label: t('Heading', '标题') },
    {
      name: 'variant',
      type: 'select',
      defaultValue: 'theme',
      label: t('Style', '样式'),
      options: [
        { label: t('Theme default', '跟随主题'), value: 'theme' },
        { label: t('Large slides', '大图轮播'), value: 'carousel' },
        { label: t('Cards', '卡片'), value: 'cards' },
        { label: t('Banner strip', '横条'), value: 'banner' },
      ],
    },
    { name: 'limit', type: 'number', defaultValue: 6, min: 1, max: 24, label: t('How many', '数量') },
    {
      name: 'fillWithFeatured',
      type: 'checkbox',
      defaultValue: true,
      label: t('Fill empty slots with featured listings', '不足时用精选条目补齐'),
    },
  ],
}

/** The people behind the counter, from Content → Team, for the branch being viewed. */
export const TeamBlock: Block = {
  slug: 'team',
  labels: { singular: t('Team (people come from "Team")', '团队风采（人员在「团队」里改）'), plural: t('Team', '团队风采') },
  fields: [
    { name: 'heading', type: 'text', localized: true, label: t('Heading', '标题') },
    { name: 'intro', type: 'textarea', localized: true, label: t('Intro', '说明') },
    { name: 'limit', type: 'number', defaultValue: 4, min: 1, max: 12, label: t('How many people', '人数') },
  ],
}

export const ContactButtonsBlock: Block = {
  slug: 'contactButtons',
  labels: { singular: t('Contact buttons (WhatsApp, WeChat…)', '联系按钮（WhatsApp、微信等）'), plural: t('Contact buttons', '联系按钮') },
  fields: [
    { name: 'heading', type: 'text', localized: true, label: t('Heading', '标题') },
    { name: 'intro', type: 'textarea', localized: true, label: t('Intro', '说明') },
  ],
}

/** Core page-builder blocks. Extensions and packs append more. */
export const blocks: Block[] = [
  HeroBlock,
  SpotlightBlock,
  TeamBlock,
  ContentBlock,
  ListingGridBlock,
  CallToActionBlock,
  ContactFormBlock,
  ContactButtonsBlock,
  VisitBlock,
]
