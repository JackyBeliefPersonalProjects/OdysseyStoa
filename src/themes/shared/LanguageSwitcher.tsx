import { LOCALE_META, localePath } from '@/i18n/config'
import type { PageContext } from '@/i18n/server'

/** Plain links to the same page in each enabled language (no JavaScript needed). */
export function LanguageSwitcher({ ctx }: { ctx: PageContext }) {
  const { locales, defaultLocale } = ctx.siteLocales
  if (locales.length < 2) return null
  return (
    <details className="lang-switch">
      <summary aria-label={ctx.t('lang.switch')}>{LOCALE_META[ctx.locale].label}</summary>
      <ul>
        {locales.map((l) => (
          <li key={l}>
            <a href={localePath(l, ctx.path, defaultLocale)} hrefLang={LOCALE_META[l].hreflang} lang={LOCALE_META[l].hreflang} aria-current={l === ctx.locale ? 'true' : undefined}>
              {LOCALE_META[l].label}
            </a>
          </li>
        ))}
      </ul>
    </details>
  )
}
