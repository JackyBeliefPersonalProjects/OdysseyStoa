import { existsSync } from 'node:fs'
import path from 'node:path'
import { describe, expect, it, vi } from 'vitest'
import type { Branch, Site } from '@/payload-types'
import { coffeeSeed } from '@/packs/coffee/seed'
import { isBranchSlug } from '@/lib/branches-shared'

vi.mock('@/lib/payload', () => ({ getPayloadClient: vi.fn() }))
const { availableAt, branchIds, siteAtBranch } = await import('@/lib/branches')

const site = {
  id: 1,
  name: 'Shop',
  theme: 'roastery',
  phone: '+1 718 555 0100',
  email: 'hello@example.com',
  business: { streetAddress: '1 Main St', timeZone: 'America/New_York' },
  contactChannels: [{ type: 'phone', value: '+1 718 555 0100' }],
} as unknown as Site

const branch = (over: Partial<Branch> = {}) => ({ id: 7, title: 'HK', slug: 'hong-kong', ...over }) as Branch

describe('siteAtBranch', () => {
  it('keeps the site as is without a branch', () => {
    expect(siteAtBranch(site, null)).toBe(site)
  })

  it('takes theme, address, phone and channels from the branch', () => {
    const b = branch({
      theme: 'harbour',
      phone: '+852 5555 0142',
      business: { streetAddress: '18 Example St', timeZone: 'Asia/Hong_Kong' },
      contactChannels: [{ type: 'whatsapp', value: '+852 5555 0142' }],
    } as Partial<Branch>)
    const s = siteAtBranch(site, b)
    expect(s.theme).toBe('harbour')
    expect(s.business?.timeZone).toBe('Asia/Hong_Kong')
    expect(s.phone).toBe('+852 5555 0142')
    expect(s.email).toBe('hello@example.com')
    expect(s.contactChannels?.[0].type).toBe('whatsapp')
    expect(s.name).toBe('Shop')
  })

  it('falls back to the site for anything the branch leaves empty', () => {
    const s = siteAtBranch(site, branch({ business: { openingHours: [] }, contactChannels: [] } as Partial<Branch>))
    expect(s.theme).toBe('roastery')
    expect(s.business?.streetAddress).toBe('1 Main St')
    expect(s.contactChannels).toBe(site.contactChannels)
  })
})

describe('availableAt', () => {
  it('shows items without branches everywhere', () => {
    expect(availableAt(null, branch())).toBe(true)
    expect(availableAt([], branch())).toBe(true)
  })

  it('limits items to their branches, by id or populated doc', () => {
    expect(availableAt([7], branch())).toBe(true)
    expect(availableAt([{ id: 7 }], branch())).toBe(true)
    expect(availableAt([8], branch())).toBe(false)
    expect(availableAt([8], null)).toBe(true)
    expect(branchIds([{ id: 3 }, 4])).toEqual([3, 4])
  })
})

describe('isBranchSlug', () => {
  it('accepts slugs and rejects anything else', () => {
    expect(isBranchSlug('hong-kong')).toBe(true)
    expect(isBranchSlug('香港')).toBe(true)
    expect(isBranchSlug('a/b')).toBe(false)
    expect(isBranchSlug('')).toBe(false)
    expect(isBranchSlug('x'.repeat(81))).toBe(false)
  })
})

describe('coffee demo content', () => {
  const c = coffeeSeed.collections
  const ids = (name: string) => new Set((c[name] ?? []).map((d) => (d as { id: string }).id))

  it('has three branches with their own themes', () => {
    const themes = (c.branches ?? []).map((b) => (b as Record<string, unknown>).theme)
    expect(themes).toEqual(['roastery', 'harbour', 'cedar'])
  })

  it('only points at branches, media and listings that exist', () => {
    const branches = ids('branches')
    const media = ids('media')
    const listings = ids('listings')
    for (const doc of [...(c.listings ?? []), ...(c.spotlights ?? [])] as Record<string, unknown>[]) {
      for (const b of (doc.branches as string[] | undefined) ?? []) expect(branches.has(b), `${doc.id} → ${b}`).toBe(true)
      if (doc.coverImage) expect(media.has(doc.coverImage as string), String(doc.id)).toBe(true)
      if (doc.listing) expect(listings.has(doc.listing as string), String(doc.id)).toBe(true)
    }
    for (const b of (c.branches ?? []) as Record<string, unknown>[]) if (b.heroImage) expect(media.has(b.heroImage as string)).toBe(true)
  })

  it('ships every image it references', () => {
    for (const m of (c.media ?? []) as unknown as { filename: string }[]) {
      expect(existsSync(path.join('public/packs/coffee', m.filename)), m.filename).toBe(true)
    }
  })
})
