import { describe, expect, it } from 'vitest'
import { cleanWording, wordingEntries } from '@/i18n/wording'
import { createTranslator } from '@/i18n/messages'
import { BLANK, blankValue, withoutBlanks } from '@/lib/blank'
import { matchmakingPack } from '@/packs/matchmaking'

const entries = wordingEntries(matchmakingPack)

describe('site wording', () => {
  it('lists everyday keys for owners and pack text as admin-only', () => {
    expect(entries.find((e) => e.key === 'inquiry.send')?.adminOnly).toBe(false)
    expect(entries.find((e) => e.key === 'age.title')?.adminOnly).toBe(true)
    expect(entries.find((e) => e.key === 'inquiry.send')?.defaults['zh-Hant']).toBe('送出申請')
  })

  it('drops unknown keys and empty text', () => {
    const out = cleanWording({ en: { 'inquiry.send': ' Go ', 'nope.key': 'x', 'inquiry.heading': '  ' } }, {}, entries, true)
    expect(out).toEqual({ en: { 'inquiry.send': 'Go' } })
  })

  it('keeps admin-only text unchanged when a shop owner saves', () => {
    const previous = { en: { 'age.title': 'Adults only (legal-approved)' } }
    const out = cleanWording({ en: { 'age.title': 'Come in!', 'inquiry.send': 'Go' } }, previous, entries, false)
    expect(out.en).toEqual({ 'age.title': 'Adults only (legal-approved)', 'inquiry.send': 'Go' })
  })

  it('reworded text wins over the built-in text', () => {
    const t = createTranslator('es', matchmakingPack.messages, { 'inquiry.send': 'Enviar ya' })
    expect(t('inquiry.send')).toBe('Enviar ya')
    expect(t('age.leave')).not.toBe('age.leave')
  })
})

describe('cleared wording', () => {
  it("keeps an exact '' (show nothing) and drops whitespace typed by accident", () => {
    const out = cleanWording({ en: { 'inquiry.send': '', 'inquiry.heading': '  ' } }, {}, entries, true)
    expect(out.en).toEqual({ 'inquiry.send': '' })
  })
})

describe('cleared page text', () => {
  it('is stored so that it neither borrows the main language nor fails a required field', () => {
    expect(blankValue('en')).toBeNull()
    expect(blankValue('en', true)).toBe(BLANK)
    expect(blankValue('es')).toBe(BLANK)
  })
  it('reads as empty on the site', () => {
    expect(withoutBlanks({ heading: BLANK, text: 'Hi', n: 1 })).toEqual({ heading: '', text: 'Hi', n: 1 })
    expect(createTranslator('en', {}, { 'inquiry.send': '' })('inquiry.send')).toBe('')
  })
})
