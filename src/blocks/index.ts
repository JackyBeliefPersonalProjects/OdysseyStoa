import type { Block } from 'payload'
import { t } from '@/lib/i18n'

const linkFields = (prefix: string) => [
  { name: `${prefix}Label`, type: 'text' as const, label: t('Button label', '按钮文字') },
  { name: `${prefix}Href`, type: 'text' as const, label: t('Button link', '按钮链接') },
]

export const HeroBlock: Block = {
  slug: 'hero',
  labels: { singular: t('Hero', '首屏横幅'), plural: t('Heroes', '首屏横幅') },
  fields: [
    { name: 'heading', type: 'text', required: true, label: t('Heading', '标题') },
    { name: 'subheading', type: 'textarea', label: t('Subheading', '副标题') },
    { name: 'image', type: 'upload', relationTo: 'media', label: t('Background image', '背景图') },
    ...linkFields('cta'),
  ],
}

export const ContentBlock: Block = {
  slug: 'content',
  labels: { singular: t('Rich text', '富文本'), plural: t('Rich text', '富文本') },
  fields: [{ name: 'body', type: 'richText', required: true, label: t('Content', '内容') }],
}

export const ListingGridBlock: Block = {
  slug: 'listingGrid',
  labels: { singular: t('Listing grid', '商品/服务列表'), plural: t('Listing grids', '商品/服务列表') },
  fields: [
    { name: 'heading', type: 'text', label: t('Heading', '标题') },
    { name: 'listingType', type: 'relationship', relationTo: 'listing-types', label: t('Listing type', '类型') },
    { name: 'category', type: 'relationship', relationTo: 'categories', label: t('Category', '分类') },
    { name: 'featuredOnly', type: 'checkbox', label: t('Featured only', '仅精选') },
    { name: 'limit', type: 'number', defaultValue: 6, min: 1, max: 48, label: t('How many', '数量') },
  ],
}

export const CallToActionBlock: Block = {
  slug: 'cta',
  labels: { singular: t('Call to action', '行动号召'), plural: t('Calls to action', '行动号召') },
  fields: [
    { name: 'heading', type: 'text', required: true, label: t('Heading', '标题') },
    { name: 'text', type: 'textarea', label: t('Text', '文字') },
    ...linkFields('button'),
  ],
}

export const ContactFormBlock: Block = {
  slug: 'contactForm',
  labels: { singular: t('Contact form', '联系表单'), plural: t('Contact forms', '联系表单') },
  fields: [
    { name: 'heading', type: 'text', defaultValue: 'Get in touch', label: t('Heading', '标题') },
    { name: 'intro', type: 'textarea', label: t('Intro', '说明') },
  ],
}

/** Core page-builder blocks. Extensions append more via `OdysseyExtension.blocks`. */
export const blocks: Block[] = [HeroBlock, ContentBlock, ListingGridBlock, CallToActionBlock, ContactFormBlock]
