import { describe, expect, it } from 'vitest'
import { localeFromPrefix, localePath, resolveSiteLocales } from '@/i18n/config'
import { createTranslator } from '@/i18n/messages'
import { contactHref, opensExternally } from '@/lib/contact-channels'

describe('contactHref', () => {
  it('builds app links from numbers and handles', () => {
    expect(contactHref({ type: 'whatsapp', value: '+1 (212) 555-0100' })).toBe('https://wa.me/12125550100')
    expect(contactHref({ type: 'telegram', value: '@odyssey' })).toBe('https://t.me/odyssey')
    expect(contactHref({ type: 'phone', value: '+1 212 555 0100' })).toBe('tel:+12125550100')
    expect(contactHref({ type: 'email', value: 'hi@example.com' })).toBe('mailto:hi@example.com')
    expect(contactHref({ type: 'instagram', value: 'https://instagram.com/x' })).toBe('https://instagram.com/x')
  })

  it('has no link for WeChat IDs (shown as ID + QR code) and rejects non-http URLs', () => {
    expect(contactHref({ type: 'wechat', value: 'odyssey_ny' })).toBeNull()
    expect(contactHref({ type: 'website', value: 'javascript:alert(1)' })).toBeNull()
    expect(contactHref({ type: 'whatsapp', value: '   ' })).toBeNull()
  })

  it('opens social apps in a new tab but not phone or email', () => {
    expect(opensExternally('whatsapp')).toBe(true)
    expect(opensExternally('phone')).toBe(false)
  })
})

describe('locale routing', () => {
  it('maps URL prefixes to locales', () => {
    expect(localeFromPrefix('zh-hant')).toBe('zh-Hant')
    expect(localeFromPrefix('es')).toBe('es')
    expect(localeFromPrefix('fr')).toBeNull()
  })

  it('leaves the default locale unprefixed', () => {
    expect(localePath('en', '/listings', 'en')).toBe('/listings')
    expect(localePath('zh-Hant', '/listings', 'en')).toBe('/zh-hant/listings')
    expect(localePath('es', '/', 'en')).toBe('/es')
  })

  it('enables only the languages the site picked, plus the default', () => {
    const r = resolveSiteLocales({ languages: ['es', 'nope'] })
    expect(r.locales).toEqual(['en', 'es'])
  })
})

describe('createTranslator', () => {
  it('falls back to English and fills placeholders', () => {
    const t = createTranslator('es', { es: { 'custom.key': 'Hola {name}' } })
    expect(t('custom.key', { name: 'Ana' })).toBe('Hola Ana')
    expect(t('nav.browse')).toBe('Explorar')
  })
})
