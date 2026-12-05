import { describe, expect, it } from 'vitest'
import { OWNER_WORDING, WORDING_GROUPS, wordingEntries } from '@/i18n/wording'
import { sitePath } from '@/lib/site-path'
import { matchmakingPack } from '@/packs/matchmaking'

describe('sitePath (admin preview links)', () => {
  it('has no prefix in the default language and one in the others', () => {
    expect(sitePath('/listings/ava', 'en')).toBe('/listings/ava')
    expect(sitePath('/listings/ava', 'es')).toBe('/es/listings/ava')
    expect(sitePath('/', 'zh-Hant')).toBe('/zh-Hant')
    expect(sitePath('/', undefined)).toBe('/')
    expect(sitePath('visit', 'all')).toBe('/visit')
  })
})

describe('owner wording groups', () => {
  it('puts every owner entry in a known group', () => {
    const ids = new Set(WORDING_GROUPS.map((g) => g.id))
    for (const w of OWNER_WORDING) expect(ids.has(w.group)).toBe(true)
  })
  it('keeps pack compliance text for admins only, outside the groups', () => {
    const entries = wordingEntries(matchmakingPack)
    expect(entries.filter((e) => !e.adminOnly).every((e) => e.group)).toBe(true)
    expect(entries.filter((e) => e.adminOnly).every((e) => !e.group)).toBe(true)
  })
})
