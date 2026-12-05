import fs from 'node:fs'
import path from 'node:path'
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
  it('uses the member fields the owner asked for, every one filled in the samples', () => {
    const [type] = matchmakingSeed.collections['listing-types'] as unknown as {
      fields: { name: string }[]
    }[]
    const names = type.fields.map((f) => f.name)
    expect(names).toEqual([
      'age',
      'height',
      'weight',
      'measurements',
      'ethnicity',
      'skinTone',
      'languages',
      'specs',
      'consent',
    ])
    const listings = matchmakingSeed.collections.listings as unknown as {
      attributes: Record<string, unknown>
    }[]
    for (const l of listings) for (const n of names) expect(l.attributes[n], n).toBeDefined()
  })
  it('gives every sample member specs in each language, two extra photos and a short video file', () => {
    const listings = matchmakingSeed.collections.listings as unknown as {
      slug: string
      comingSoon: boolean
      gallery: string[]
      video: string
      attributes: { specs: { name: string; value: string }[] }
      localizedAttributes: Record<string, { specs: { name: string; value: string }[] }>
    }[]
    const media = matchmakingSeed.collections.media as unknown as { id: string; filename: string }[]
    const fileOf = (id: string) => media.find((m) => m.id === id)?.filename ?? ''
    for (const l of listings) {
      expect(l.attributes.specs).toHaveLength(3)
      expect(l.localizedAttributes['zh-Hant'].specs).toHaveLength(3)
      expect(l.localizedAttributes.es.specs).toHaveLength(3)
      expect(l.gallery.map(fileOf)).toEqual([`member-${l.slug}-2.jpg`, `member-${l.slug}-3.jpg`])
      expect(fileOf(l.video)).toBe(`member-${l.slug}.mp4`)
      for (const id of [...l.gallery, l.video]) {
        expect(fs.existsSync(path.join('public/packs/matchmaking', fileOf(id)))).toBe(true)
      }
    }
    expect(listings.filter((l) => l.comingSoon).map((l) => l.slug)).toEqual(['hannah', 'jasmine'])
  })
})
