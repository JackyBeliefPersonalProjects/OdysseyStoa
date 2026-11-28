import type { CollectionConfig } from 'payload'
import { hasRole, isAdmin, isAdminField } from '@/access'
import { t } from '@/lib/i18n'

export const Users: CollectionConfig = {
  slug: 'users',
  labels: { singular: t('User', '用户'), plural: t('Users', '用户') },
  admin: { useAsTitle: 'email', group: t('Settings', '设置') },
  auth: true,
  access: {
    // Admins manage everyone; editors can read and update themselves only.
    read: ({ req }) => (hasRole(req.user, 'admin') ? true : req.user ? { id: { equals: req.user.id } } : false),
    update: ({ req }) => (hasRole(req.user, 'admin') ? true : req.user ? { id: { equals: req.user.id } } : false),
    create: isAdmin,
    delete: isAdmin,
  },
  fields: [
    { name: 'name', type: 'text', label: t('Name', '姓名') },
    {
      name: 'roles',
      type: 'select',
      hasMany: true,
      required: true,
      defaultValue: ['editor'],
      label: t('Roles', '角色'),
      saveToJWT: true,
      access: { create: isAdminField, update: isAdminField },
      options: [
        { label: t('Admin', '管理员'), value: 'admin' },
        { label: t('Editor', '编辑'), value: 'editor' },
      ],
    },
  ],
  hooks: {
    beforeChange: [
      // The very first account becomes an admin, so a fresh install is never locked out.
      async ({ data, operation, req }) => {
        if (operation !== 'create') return data
        const { totalDocs } = await req.payload.count({ collection: 'users', req })
        if (totalDocs === 0) data.roles = ['admin']
        return data
      },
    ],
  },
}
