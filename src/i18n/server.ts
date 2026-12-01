import { cookies, headers } from 'next/headers'
import { notFound, redirect } from 'next/navigation'
import { cache } from 'react'
import type { FormatContext } from '@/listing-fields/types'
import { BRANCH_HEADER, getBranches, siteAtBranch } from '@/lib/branches'
import { getSite, getWording, siteUrl } from '@/lib/payload'
import { THEME_COOKIE, themePreviewEnabled } from '@/lib/theme-preview'
import { builtinThemes } from '@/themes/manifest'
import { activePack } from '@/packs'
import type { Branch, Site } from '@/payload-types'
import { DEFAULT_LOCALE, LOCALE_META, localeFromPrefix, localePath, resolveSiteLocales, type Locale, type SiteLocales } from './config'
import { createTranslator, type Translate } from './messages'

/** Everything a front-end page or theme component needs to render in the visitor's language. */
export interface PageContext {
  locale: Locale
  site: Site
  siteLocales: SiteLocales
  t: Translate
  /** Localize an internal path ("/listings" → "/es/listings"). */
  href: (path: string) => string
  /** Absolute URL of an internal path in a given locale (default: current). */
  absolute: (path: string, locale?: Locale) => string
  fmt: FormatContext
  /** Current path without the locale prefix, e.g. "/listings?type=x" (set by src/proxy.ts). */
  path: string
  /** The branch being viewed (null when the site has no branches). `site` already reflects it. */
  branch: Branch | null
  /** All active branches, main location first. */
  branches: Branch[]
}

/** The site in a previewed theme (see src/lib/theme-preview.ts), if it is one of this pack's themes. */
const withPreviewTheme = (site: Site, wanted?: string): Site => {
  if (!wanted || !themePreviewEnabled()) return site
  const allowed = activePack.themes?.length ? activePack.themes : builtinThemes
  return allowed.some((th) => th.id === wanted) ? { ...site, theme: wanted as Site['theme'] } : site
}

/** The URL segment used internally for the default (unprefixed) locale; see src/proxy.ts. */
export const DEFAULT_SEGMENT = 'default'

/**
 * Resolve the `[locale]` route segment into a page context. 404s for languages this site has
 * not enabled, and redirects "/en/..." to "/..." when en is the default.
 */
export const getPageContext = cache(async (segment: string): Promise<PageContext> => {
  const locale = segment === DEFAULT_SEGMENT ? DEFAULT_LOCALE : localeFromPrefix(segment)
  if (!locale) notFound()

  const h = await headers()
  const path = h.get('x-ostoa-path') || '/'
  if (segment !== DEFAULT_SEGMENT && locale === DEFAULT_LOCALE) redirect(path)

  const [baseSite, branches, wording] = await Promise.all([getSite(locale), getBranches(locale), getWording()])
  const wanted = h.get(BRANCH_HEADER)
  const branch = branches.find((b) => b.slug === wanted) ?? branches[0] ?? null
  const site = withPreviewTheme(siteAtBranch(baseSite, branch), (await cookies()).get(THEME_COOKIE)?.value)
  const siteLocales = resolveSiteLocales(site)
  if (!siteLocales.locales.includes(locale)) notFound()

  const base = siteUrl(site)
  const t = createTranslator(locale, activePack.messages, wording[locale])
  return {
    locale,
    site,
    siteLocales,
    t,
    path,
    branch,
    branches,
    href: (p) => localePath(locale, p, siteLocales.defaultLocale),
    absolute: (p, l = locale) => `${base}${localePath(l, p, siteLocales.defaultLocale)}`,
    fmt: { intl: LOCALE_META[locale].intl, t },
  }
})

/**
 * hreflang alternates and canonical URL for a path. `translatedIn` limits the alternates to
 * languages the document actually has (others fall back and are marked noindex).
 */
export const alternates = (ctx: PageContext, path: string, translatedIn?: Locale[]) => {
  const langs = ctx.siteLocales.locales.filter((l) => !translatedIn || translatedIn.includes(l))
  return {
    canonical: ctx.absolute(path),
    languages: {
      ...Object.fromEntries(langs.map((l) => [LOCALE_META[l].hreflang, ctx.absolute(path, l)])),
      'x-default': ctx.absolute(path, ctx.siteLocales.defaultLocale),
    },
  }
}
