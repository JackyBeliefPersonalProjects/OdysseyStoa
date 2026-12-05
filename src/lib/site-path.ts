import { DEFAULT_LOCALE } from '@/i18n/config'

/**
 * A front-end path in a content language: the default language has no prefix ("/listings/ava"),
 * the others have one ("/es/listings/ava"). Used by the admin's "Preview" buttons.
 */
export const sitePath = (path: string, locale?: string | null): string => {
  const clean = path.startsWith('/') ? path : `/${path}`
  if (!locale || locale === DEFAULT_LOCALE || locale === 'all') return clean
  return clean === '/' ? `/${locale}` : `/${locale}${clean}`
}
