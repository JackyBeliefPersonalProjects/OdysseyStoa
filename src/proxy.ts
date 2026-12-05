import { NextResponse, type NextRequest } from 'next/server'
import { localeFromPrefix } from '@/i18n/config'
import { BRANCH_COOKIE, BRANCH_HEADER, BRANCH_PARAM, LOCATIONS_PATH, isBranchSlug } from '@/lib/branches-shared'
import { THEME_COOKIE, THEME_PARAM, isThemeId, themePreviewEnabled } from '@/lib/theme-preview'

/**
 * Language routing. Front-end pages live under `app/(frontend)/[locale]/`:
 *   /es/listings  → [locale]=es
 *   /listings     → rewritten to /default/listings (the site's default language, no prefix)
 * The original path (without locale) is passed on in `x-ostoa-path` for the language switcher.
 * Whether a language is enabled, and "/en/…" → "/…" for the default language, is decided in
 * `getPageContext()` because those settings live in the database.
 *
 * Branches: `?branch=<slug>` remembers the visitor's branch in a cookie and redirects to the
 * clean URL; `/locations/<slug>` always shows that branch.
 *
 * Theme preview: `?theme=<id>` works the same way (see src/lib/theme-preview.ts). The choice is passed on in
 * `x-ostoa-branch`; unknown slugs fall back to the main location in `getPageContext()`.
 */
const YEAR = 60 * 60 * 24 * 365

/**
 * Admin language. Payload picks it from its `payload-lng` cookie, else from the browser's
 * language. With ADMIN_DEFAULT_LANGUAGE set (e.g. "zh"), a browser that has not chosen a language
 * yet gets that one, so shop owners land in their language whatever their phone is set to. They
 * can still switch on the Account page (which sets the cookie).
 */
const ADMIN_LANGUAGES = new Set(['en', 'zh'])
const LANGUAGE_COOKIE = 'payload-lng'

const adminLanguage = (req: NextRequest): NextResponse => {
  const wanted = process.env.ADMIN_DEFAULT_LANGUAGE?.trim() ?? ''
  if (!ADMIN_LANGUAGES.has(wanted) || req.cookies.has(LANGUAGE_COOKIE)) return NextResponse.next()
  const headers = new Headers(req.headers)
  const existing = headers.get('cookie')
  headers.set('cookie', `${existing ? `${existing}; ` : ''}${LANGUAGE_COOKIE}=${wanted}`)
  const res = NextResponse.next({ request: { headers } })
  res.cookies.set(LANGUAGE_COOKIE, wanted, { path: '/', maxAge: YEAR, sameSite: 'lax' })
  return res
}

export function proxy(req: NextRequest) {
  const { pathname, search } = req.nextUrl
  if (pathname === '/admin' || pathname.startsWith('/admin/')) return adminLanguage(req)
  const segments = pathname.split('/')
  const first = segments[1]

  // Theme preview link (?theme=<id>): remember it in a cookie and go to the clean URL.
  const look = req.nextUrl.searchParams.get(THEME_PARAM)
  if (look !== null && themePreviewEnabled()) {
    const url = req.nextUrl.clone()
    url.searchParams.delete(THEME_PARAM)
    const res = NextResponse.redirect(url, 303)
    if (isThemeId(look)) res.cookies.set(THEME_COOKIE, look, { path: '/', sameSite: 'lax' })
    else res.cookies.delete(THEME_COOKIE)
    return res
  }

  const picked = req.nextUrl.searchParams.get(BRANCH_PARAM)
  if (picked !== null) {
    const url = req.nextUrl.clone()
    url.searchParams.delete(BRANCH_PARAM)
    const res = NextResponse.redirect(url, 303)
    if (isBranchSlug(picked)) res.cookies.set(BRANCH_COOKIE, picked, { path: '/', maxAge: YEAR, sameSite: 'lax' })
    else res.cookies.delete(BRANCH_COOKIE)
    return res
  }

  // Never expose the internal segment.
  if (first === 'default') {
    const url = req.nextUrl.clone()
    url.pathname = `/${segments.slice(2).join('/')}`
    return NextResponse.redirect(url, 308)
  }

  const prefixed = Boolean(localeFromPrefix(first))
  const rest = prefixed ? `/${segments.slice(2).join('/')}` : pathname
  const headers = new Headers(req.headers)
  headers.set('x-ostoa-path', `${rest}${search}`)

  // Which branch: the location page being viewed, else the visitor's saved choice.
  const locationSlug = rest.startsWith(`${LOCATIONS_PATH}/`) ? decodeURIComponent(rest.split('/')[2] ?? '') : null
  const saved = req.cookies.get(BRANCH_COOKIE)?.value
  const branch = isBranchSlug(locationSlug) ? locationSlug : isBranchSlug(saved) ? saved : null
  if (branch) headers.set(BRANCH_HEADER, branch)
  else headers.delete(BRANCH_HEADER)

  let res: NextResponse
  if (prefixed) {
    res = NextResponse.next({ request: { headers } })
  } else {
    const url = req.nextUrl.clone()
    url.pathname = `/default${pathname === '/' ? '' : pathname}`
    res = NextResponse.rewrite(url, { request: { headers } })
  }
  // Opening a location page also makes it the visitor's branch for the rest of the site.
  if (isBranchSlug(locationSlug) && locationSlug !== saved) {
    res.cookies.set(BRANCH_COOKIE, locationSlug, { path: '/', maxAge: YEAR, sameSite: 'lax' })
  }
  return res
}

export const config = {
  // Front end: everything except the admin, API, Next internals and files with an extension.
  // Admin pages: only to set the default admin language.
  matcher: ['/((?!(?:admin|api|_next)(?:/|$)|sitemap\\.xml$|robots\\.txt$|.*\\.[a-zA-Z0-9]+$).*)', '/admin', '/admin/:path*'],
}
