import type { CollectionConfig } from 'payload'
import { isAdmin, isLoggedIn } from '@/access'
import { t } from '@/lib/i18n'
import { GROUP_DAILY } from '@/lib/admin-groups'
import { notifyNewInquiry } from '@/lib/notify'

/**
 * Visitor inquiries. The public creates them only through the site's server action
 * (`src/app/(frontend)/actions.ts`), which adds spam checks; the REST API is closed to the public.
 */
export const Inquiries: CollectionConfig = {
  slug: 'inquiries',
  labels: { singular: t('Inquiry', '询盘'), plural: t('Inquiries', '询盘') },
  admin: {
    useAsTitle: 'name',
    group: GROUP_DAILY,
    defaultColumns: ['name', 'email', 'listing', 'status', 'createdAt'],
  },
  access: { read: isLoggedIn, create: isLoggedIn, update: isLoggedIn, delete: isAdmin },
  fields: [
    {
      type: 'row',
      fields: [
        { name: 'name', type: 'text', required: true, label: t('Name', '姓名') },
        { name: 'email', type: 'email', required: true, label: t('Email', '邮箱') },
        { name: 'phone', type: 'text', label: t('Phone', '电话') },
      ],
    },
    { name: 'message', type: 'textarea', required: true, maxLength: 5000, label: t('Message', '留言') },
    { name: 'listing', type: 'relationship', relationTo: 'listings', label: t('About listing', '咨询的条目') },
    { name: 'sourceUrl', type: 'text', label: t('Sent from page', '来源页面'), admin: { readOnly: true } },
    {
      name: 'locale',
      type: 'text',
      label: t('Visitor language', '访客语言'),
      admin: { readOnly: true, position: 'sidebar' },
    },
    {
      name: 'status',
      type: 'select',
      defaultValue: 'new',
      label: t('Status', '状态'),
      admin: { position: 'sidebar' },
      options: [
        { label: t('New', '新询盘'), value: 'new' },
        { label: t('Replied', '已回复'), value: 'replied' },
        { label: t('Closed', '已关闭'), value: 'closed' },
        { label: t('Spam', '垃圾信息'), value: 'spam' },
      ],
    },
    { name: 'notes', type: 'textarea', label: t('Internal notes', '内部备注'), admin: { position: 'sidebar' } },
  ],
  hooks: {
    afterChange: [
      ({ doc, operation, req, context }) => {
        // Imported inquiries are old ones: don't email about them again.
        if (operation === 'create' && !context?.odysseyImport) void notifyNewInquiry(req.payload, doc)
        return doc
      },
    ],
  },
}
