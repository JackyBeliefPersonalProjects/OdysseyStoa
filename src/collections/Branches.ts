import type { CollectionConfig } from 'payload'
import { adminSees, anyone, isAdmin, isAdminField, isLoggedIn } from '@/access'
import { slugField } from '@/fields/slug'
import { businessField, contactChannelsField } from '@/globals/Site'
import { t } from '@/lib/i18n'
import { GROUP_SHOP } from '@/lib/admin-groups'
import type { ThemeManifest } from '@/themes/manifest'

/**
 * Locations of the same business (a café's shops, a studio's rooms in two boroughs…). Each has
 * its own address, hours and contact buttons, may use its own theme, and can limit which
 * listings it shows. Visitors switch between them in the header; each also has its own page at
 * /locations/<slug> for search engines. With no branches, the site uses Site → Business info.
 */
export const createBranches = (themes: ThemeManifest[]): CollectionConfig => ({
  slug: 'branches',
  labels: { singular: t('Branch', '分店'), plural: t('Branches', '分店') },
  admin: {
    useAsTitle: 'title',
    group: GROUP_SHOP,
    defaultColumns: ['title', 'slug', 'theme', 'order', 'active'],
    description: t(
      'Your locations. The first one (lowest order) is the main location shown by default.',
      '你的各家分店。排序最小的是默认显示的主店。',
    ),
  },
  defaultSort: 'order',
  // Shop owners keep hours, address and contact up to date; adding or removing a branch and
  // its look stay with the admin.
  access: { read: anyone, create: isAdmin, update: isLoggedIn, delete: isAdmin },
  fields: [
    { name: 'title', type: 'text', required: true, localized: true, label: t('Name, e.g. "Hong Kong · Sheung Wan"', '名称，例如「香港 · 上环」') },
    slugField('title'),
    { name: 'active', type: 'checkbox', defaultValue: true, label: t('Active', '启用'), admin: { position: 'sidebar' } },
    { name: 'order', type: 'number', defaultValue: 0, label: t('Order', '排序'), admin: { position: 'sidebar' } },
    {
      name: 'theme',
      type: 'select',
      label: t('Look for this branch', '这家分店的风格'),
      access: { update: isAdminField },
      options: themes.map((th) => ({ value: th.id, label: t(th.label.en, th.label.zh) })),
      admin: {
        position: 'sidebar',
        condition: adminSees,
        description: t('Empty = the site theme. Switching branch switches the whole look.', '留空则使用站点主题。切换分店时整站风格随之切换。'),
      },
    },
    {
      type: 'tabs',
      tabs: [
        {
          label: t('Welcome', '欢迎语'),
          fields: [
            { name: 'headline', type: 'text', localized: true, label: t('Headline (replaces the home hero heading)', '大标题（替换首页首屏标题）') },
            { name: 'intro', type: 'textarea', localized: true, label: t('Intro', '简介') },
            { name: 'heroImage', type: 'upload', relationTo: 'media', label: t('Hero image', '首屏图片') },
          ],
        },
        {
          label: t('Address & hours', '地址和营业时间'),
          fields: [businessField()],
        },
        {
          label: t('Contact', '联系方式'),
          fields: [
            { name: 'phone', type: 'text', label: t('Phone', '电话') },
            { name: 'email', type: 'email', label: t('Email', '邮箱') },
            {
              ...contactChannelsField(),
              admin: { description: t('Empty = the site-wide buttons.', '留空则使用站点统一的联系按钮。') },
            } as never,
          ],
        },
      ],
    },
  ],
})

/** "Only at these branches" on listings and spotlights. Empty means every branch. */
export const branchesRelationField = {
  name: 'branches',
  type: 'relationship' as const,
  relationTo: 'branches' as const,
  hasMany: true,
  label: t('Only at these branches', '仅在这些分店'),
  admin: {
    position: 'sidebar' as const,
    description: t('Leave empty to show it at every branch.', '留空则所有分店都显示。'),
  },
}
