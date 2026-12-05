import type { CollectionConfig } from 'payload'
import { isLoggedIn } from '@/access'
import { t } from '@/lib/i18n'
import { GROUP_SHOP } from '@/lib/admin-groups'
import { branchesRelationField } from './Branches'

/**
 * The people behind the counter: a café's manager and baristas, a studio's therapists, a
 * matchmaker's consultants. The "Team" page block shows the ones working at the branch being
 * viewed, in the active theme's style. Someone who works at several branches (or the founder,
 * shown everywhere) is one entry with several branches, or none.
 */
export const TeamMembers: CollectionConfig = {
  slug: 'team-members',
  labels: { singular: t('Team member', '团队成员'), plural: t('Team', '团队风采') },
  admin: {
    useAsTitle: 'name',
    group: GROUP_SHOP,
    defaultColumns: ['name', 'role', 'active'],
    description: t(
      'People shown in the "Team" block on your pages, in this order: drag a row by its handle to move it. The first person is shown largest.',
      '页面「团队风采」区展示的人员，顺序和这里一样：按住每行左边的把手拖动即可调整。第一位显示得最大。',
    ),
    preview: () => '/',
  },
  orderable: true,
  defaultSort: '_order',
  access: {
    read: ({ req }) => (req.user ? true : { active: { equals: true } }),
    create: isLoggedIn,
    update: isLoggedIn,
    delete: isLoggedIn,
  },
  fields: [
    {
      type: 'row',
      fields: [
        { name: 'name', type: 'text', required: true, localized: true, label: t('Name', '姓名') },
        { name: 'role', type: 'text', localized: true, label: t('Role, e.g. "Store manager & head barista"', '职位，例如「店长兼首席咖啡师」') },
      ],
    },
    {
      name: 'photo',
      type: 'upload',
      relationTo: 'media',
      label: t('Photo (portrait, 4:5 works best)', '照片（竖版，4:5 最佳）'),
      admin: { description: t('No photo: their initial is shown instead.', '没有照片时显示姓名首字母。') },
    },
    {
      name: 'photoFocus',
      type: 'select',
      defaultValue: 'center',
      label: t('Keep in view when cropped', '裁切时保留'),
      options: [
        { label: t('Top (face near the top)', '上方（脸在上方）'), value: 'top' },
        { label: t('Centre', '中间'), value: 'center' },
        { label: t('Bottom', '下方'), value: 'bottom' },
      ],
    },
    { name: 'bio', type: 'textarea', localized: true, label: t('About them (two or three sentences)', '简介（两三句话）') },
    { name: 'quote', type: 'text', localized: true, label: t('In their words (optional)', '一句话（可选）') },
    {
      name: 'highlights',
      type: 'array',
      maxRows: 4,
      label: t('Highlights, e.g. specialty or signature drink', '亮点，例如专长、招牌饮品'),
      labels: { singular: t('Highlight', '亮点'), plural: t('Highlights', '亮点') },
      fields: [{ name: 'text', type: 'text', required: true, localized: true, label: t('Text', '文字') }],
    },
    branchesRelationField,
    { name: 'active', type: 'checkbox', defaultValue: true, label: t('Active', '启用'), admin: { position: 'sidebar' } },
    // Replaced by drag-and-drop order; read once after the upgrade (see src/lib/on-init.ts).
    { name: 'order', type: 'number', defaultValue: 0, label: t('Order', '排序'), admin: { hidden: true } },
  ],
}
