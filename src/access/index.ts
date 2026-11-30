import type { Access, FieldAccess, Where } from 'payload'

export type Role = 'admin' | 'editor'

type MaybeUser = { roles?: Role[] | null } | null | undefined

export const hasRole = (user: MaybeUser, role: Role): boolean =>
  Boolean(user?.roles?.includes(role))

export const anyone: Access = () => true

export const isLoggedIn: Access = ({ req }) => Boolean(req.user)

export const isAdmin: Access = ({ req }) => hasRole(req.user as MaybeUser, 'admin')

export const isAdminField: FieldAccess = ({ req }) => hasRole(req.user as MaybeUser, 'admin')

/** Logged-in users see drafts; the public only sees published documents. */
export const publishedOrLoggedIn: Access = ({ req }) => {
  if (req.user) return true
  const where: Where = { _status: { equals: 'published' } }
  return where
}

/** Admin-only collections and globals are left out of the shop owner's menu. */
export const hiddenFromOwner = ({ user }: { user: unknown }) => !hasRole(user as MaybeUser, 'admin')

/** Field condition: only admins see it (pair with `access.update: isAdminField`). */
export const adminSees = (_data: unknown, _sibling: unknown, { user }: { user?: unknown }) =>
  hasRole(user as MaybeUser, 'admin')
