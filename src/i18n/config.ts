/**
 * Front-end languages.
 *
 * `SUPPORTED_LOCALES` is fixed in code because Payload's localization is part of the database
 * schema (adding a locale needs a migration). Each site then picks the subset it actually shows
 * in Site settings → Languages, and which one is the default (served without a URL prefix).
 */
export const SUPPORTED_LOCALES = ['en', 'zh-Hant', 'zh-Hans', 'es', 'ko', 'ru'] as const
export type Locale = (typeof SUPPORTED_LOCALES)[number]

export const FALLBACK_LOCALE: Locale = 'en'

export interface LocaleMeta {
  /** Name in its own language, for the language switcher. */
  label: string
  /** BCP 47 tag for <html lang> and hreflang. */
  hreflang: string
  /** Lowercase URL prefix, e.g. /zh-hant/... */
  prefix: string
  dir: 'ltr' | 'rtl'
  /** Intl locale used for numbers and dates. */
  intl: string
}

export const LOCALE_META: Record<Locale, LocaleMeta> = {
  en: { label: 'English', hreflang: 'en', prefix: 'en', dir: 'ltr', intl: 'en-US' },
  'zh-Hant': { label: '繁體中文', hreflang: 'zh-Hant', prefix: 'zh-hant', dir: 'ltr', intl: 'zh-Hant-US' },
  'zh-Hans': { label: '简体中文', hreflang: 'zh-Hans', prefix: 'zh-hans', dir: 'ltr', intl: 'zh-Hans-US' },
  es: { label: 'Español', hreflang: 'es', prefix: 'es', dir: 'ltr', intl: 'es-US' },
  ko: { label: '한국어', hreflang: 'ko', prefix: 'ko', dir: 'ltr', intl: 'ko-US' },
  ru: { label: 'Русский', hreflang: 'ru', prefix: 'ru', dir: 'ltr', intl: 'ru-US' },
}

export const isLocale = (v: unknown): v is Locale => SUPPORTED_LOCALES.includes(v as Locale)

/** Map a URL segment ("zh-hant") back to a locale code ("zh-Hant"). */
export const localeFromPrefix = (segment: string | undefined): Locale | null => {
  if (!segment) return null
  const s = segment.toLowerCase()
  return SUPPORTED_LOCALES.find((l) => LOCALE_META[l].prefix === s) ?? null
}

/**
 * The site's main language: content is written in it first, other languages fall back to it,
 * and it is served without a URL prefix. Set per deployment with DEFAULT_LOCALE.
 */
export const DEFAULT_LOCALE: Locale = isLocale(process.env.DEFAULT_LOCALE) ? process.env.DEFAULT_LOCALE : FALLBACK_LOCALE

/** Site-level language settings: the default plus the extra languages enabled in Site settings. */
export interface SiteLocales {
  defaultLocale: Locale
  locales: Locale[]
}

export const resolveSiteLocales = (site?: { languages?: string[] | null } | null): SiteLocales => {
  const defaultLocale = DEFAULT_LOCALE
  const enabled = (site?.languages ?? []).filter(isLocale)
  const locales = [defaultLocale, ...enabled.filter((l) => l !== defaultLocale)]
  return { defaultLocale, locales }
}

/**
 * Public path for a locale. The default locale has no prefix ("/listings"), others do
 * ("/es/listings"). External links and anchors are returned untouched.
 */
export const localePath = (locale: Locale, path: string, defaultLocale: Locale): string => {
  if (!path.startsWith('/') || path.startsWith('//')) return path
  if (path.startsWith('/admin') || path.startsWith('/api')) return path
  const first = path.split(/[/?#]/)[1]
  if (localeFromPrefix(first)) return path // already localized
  if (locale === defaultLocale) return path
  const prefix = `/${LOCALE_META[locale].prefix}`
  return path === '/' ? prefix : `${prefix}${path}`
}
