import { NextResponse, type NextRequest } from 'next/server'
import { localeFromPrefix } from '@/i18n/config'

/**
 * Language routing. Front-end pages live under `app/(frontend)/[locale]/`:
 *   /es/listings  → [locale]=es
 *   /listings     → rewritten to /default/listings (the site's default language, no prefix)
 * The original path (without locale) is passed on in `x-ostoa-path` for the language switcher.
 * Whether a language is enabled, and "/en/…" → "/…" for the default language, is decided in
 * `getPageContext()` because those settings live in the database.
 */
export function proxy(req: NextRequest) {
  const { pathname, search } = req.nextUrl
  const segments = pathname.split('/')
  const first = segments[1]

  // Never expose the internal segment.
  if (first === 'default') {
    const url = req.nextUrl.clone()
    url.pathname = `/${segments.slice(2).join('/')}`
    return NextResponse.redirect(url, 308)
  }

  const headers = new Headers(req.headers)
  if (localeFromPrefix(first)) {
    headers.set('x-ostoa-path', `/${segments.slice(2).join('/')}${search}`)
    return NextResponse.next({ request: { headers } })
  }

  headers.set('x-ostoa-path', `${pathname}${search}`)
  const url = req.nextUrl.clone()
  url.pathname = `/default${pathname === '/' ? '' : pathname}`
  return NextResponse.rewrite(url, { request: { headers } })
}

export const config = {
  // Everything except the admin, API, Next internals and files with an extension.
  matcher: ['/((?!(?:admin|api|_next)(?:/|$)|sitemap\\.xml$|robots\\.txt$|.*\\.[a-zA-Z0-9]+$).*)'],
}
