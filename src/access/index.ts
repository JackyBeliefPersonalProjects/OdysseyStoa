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
