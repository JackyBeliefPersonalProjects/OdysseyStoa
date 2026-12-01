import type { CollectionConfig } from 'payload'
import { hasRole, hiddenFromOwner, isAdmin, isAdminField } from '@/access'
import { t } from '@/lib/i18n'
import { GROUP_MORE } from '@/lib/admin-groups'

export const Users: CollectionConfig = {
  slug: 'users',
  labels: { singular: t('User', '用户'), plural: t('Users', '用户') },
  admin: { useAsTitle: 'email', group: GROUP_MORE, hidden: hiddenFromOwner },
  auth: {
    // 5 wrong passwords lock the account for 15 minutes (Cloudflare also rate-limits the login).
    maxLoginAttempts: 5,
    lockTime: 15 * 60 * 1000,
    // Secure cookies whenever the site is served over HTTPS (not for http://localhost).
    cookies: { secure: (process.env.PUBLIC_URL ?? '').startsWith('https://'), sameSite: 'Lax' },
  },
  access: {
    // Admins manage everyone; shop owners ("editor") can read and update themselves only.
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
        { label: t('Admin (site builder)', '管理员（建站方）'), value: 'admin' },
        // Stored as "editor" so existing accounts keep working.
        { label: t('Shop owner', '店主'), value: 'editor' },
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
