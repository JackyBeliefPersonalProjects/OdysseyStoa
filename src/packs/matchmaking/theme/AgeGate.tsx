import { cookies } from 'next/headers'
import { LOCALE_META, localePath } from '@/i18n/config'
import type { PageContext } from '@/i18n/server'
import { confirmAdult } from './age-gate-action'
import { ADULT_COOKIE } from './age-gate-cookie'

/**
 * The 18+ entry screen. It covers the whole site until the visitor confirms their age (a
 * self-declaration, remembered in a cookie). The page underneath is still in the HTML, so search
 * engines can read it. Visitors can switch language before they decide.
 */
export async function AgeGate({ ctx }: { ctx: PageContext }) {
  if ((await cookies()).get(ADULT_COOKIE)?.value === '1') return null
  const { locales, defaultLocale } = ctx.siteLocales
  return (
    <div
      className="mm-gate"
      role="dialog"
      aria-modal="true"
      aria-labelledby="mm-gate-title"
      aria-describedby="mm-gate-body"
    >
      <div className="mm-gate-card">
        <p className="mm-gate-brand">{ctx.site.name}</p>
        <p className="mm-gate-mark" aria-hidden="true">
          18+
        </p>
        <h2 id="mm-gate-title">{ctx.t('age.title')}</h2>
        <p id="mm-gate-body">{ctx.t('age.body')}</p>
        <form action={confirmAdult} className="mm-gate-actions">
          <button type="submit" className="button" autoFocus>
            {ctx.t('age.enter')}
          </button>
          <a className="button mm-ghost" href="https://www.google.com" rel="noopener noreferrer">
            {ctx.t('age.leave')}
          </a>
        </form>
        <p className="mm-gate-note small">{ctx.t('age.note')}</p>
        {locales.length > 1 && (
          <ul className="mm-gate-langs" aria-label={ctx.t('lang.switch')}>
            {locales.map((l) => (
              <li key={l}>
                <a
                  href={localePath(l, ctx.path, defaultLocale)}
                  hrefLang={LOCALE_META[l].hreflang}
                  lang={LOCALE_META[l].hreflang}
                  aria-current={l === ctx.locale ? 'true' : undefined}
                >
                  {LOCALE_META[l].label}
                </a>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}
