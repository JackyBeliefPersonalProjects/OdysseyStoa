import { cache } from 'react'
import type { Branch, Site } from '@/payload-types'
import { getPayloadClient } from './payload'

export * from './branches-shared'

/** Active branches in display order (first = main location). */
export const getBranches = cache(async (locale: string): Promise<Branch[]> => {
  const payload = await getPayloadClient()
  const { docs } = await payload.find({
    collection: 'branches',
    where: { active: { equals: true } },
    sort: ['order', 'createdAt'],
    pagination: false,
    depth: 1,
    locale: locale as never,
    overrideAccess: false,
  })
  return docs
})

const hasBusiness = (b: Branch['business']) => Boolean(b && (b.streetAddress || b.openingHours?.length))

/**
 * Site settings as seen at one branch: its theme, address and hours, phone, email and contact
 * buttons replace the site-wide ones where the branch has them. Everything that reads `site`
 * (header, footer, Visit block, structured data) follows the branch without knowing about it.
 */
export const siteAtBranch = (site: Site, branch: Branch | null): Site => {
  if (!branch) return site
  return {
    ...site,
    theme: (branch.theme as Site['theme']) || site.theme,
    business: hasBusiness(branch.business) ? (branch.business as Site['business']) : site.business,
    phone: branch.phone || site.phone,
    email: branch.email || site.email,
    contactChannels: branch.contactChannels?.length ? (branch.contactChannels as Site['contactChannels']) : site.contactChannels,
  }
}

/** Relationship ids of a listing's or spotlight's "only at these branches". */
export const branchIds = (v: unknown): (number | string)[] =>
  Array.isArray(v) ? v.map((b) => (b && typeof b === 'object' ? (b as { id: number }).id : (b as number))) : []

/** Whether something limited to `branches` shows at `branch` (empty list = everywhere). */
export const availableAt = (branches: unknown, branch: Branch | null) => {
  const ids = branchIds(branches)
  return !branch || ids.length === 0 || ids.includes(branch.id)
}
