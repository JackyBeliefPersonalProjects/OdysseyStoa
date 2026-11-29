import { describe, expect, it } from 'vitest'
import { ageProblem } from '@/packs/matchmaking/adults-only'
import { matchmakingSeed } from '@/packs/matchmaking/seed'

describe('matchmaking: adults only', () => {
  it('refuses ages under 18 and odd values', () => {
    expect(ageProblem({ age: 17 })).toMatch(/18/)
    expect(ageProblem({ age: '16' })).toMatch(/18/)
    expect(ageProblem({ age: 'abc' })).toMatch(/18/)
  })
  it('accepts adults and listings without an age field', () => {
    expect(ageProblem({ age: 18 })).toBeNull()
    expect(ageProblem({ age: '42' })).toBeNull()
    expect(ageProblem({ price: 5 })).toBeNull()
    expect(ageProblem(null)).toBeNull()
  })
  it('ships only adult sample members who agreed to a public profile', () => {
    const listings = matchmakingSeed.collections.listings as unknown as {
      attributes: { age: number; consent: boolean }
    }[]
    expect(listings.length).toBeGreaterThanOrEqual(12)
    for (const l of listings) {
      expect(l.attributes.age).toBeGreaterThanOrEqual(18)
      expect(l.attributes.consent).toBe(true)
    }
  })
})
