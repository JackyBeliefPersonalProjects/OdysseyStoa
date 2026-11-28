import type { PageContext } from '@/i18n/server'
import { dayName, weekRows } from '@/lib/opening-hours'
import { ContactButtons } from '@/themes/shared/ContactButtons'

/** Dark espresso footer: who we are, opening hours and how to reach us. */
export function Footer({ ctx }: { ctx: PageContext }) {
  const { site } = ctx
  const b = site.business ?? {}
  const rows = weekRows(b.openingHours, ctx.fmt.intl)
  const address = [b.streetAddress, [b.locality, b.region, b.postalCode].filter(Boolean).join(', ')].filter(Boolean)
  return (
    <footer className="site-footer rst-footer">
      <div className="container rst-footer-grid">
        <div>
          <p className="rst-footer-brand">{site.name}</p>
          {site.tagline && <p>{site.tagline}</p>}
          {site.footerText && <p className="rst-dim">{site.footerText}</p>}
          {!!address.length && (
            <address>
              {address.map((l) => (
                <span key={l}>{l}</span>
              ))}
            </address>
          )}
        </div>
        {!!rows.length && (
          <div>
            <p className="rst-footer-heading">{ctx.t('visit.hours')}</p>
            <dl className="rst-hours">
              {rows.map((r) => (
                <div key={r.day}>
                  <dt>{dayName(r.day, ctx.fmt.intl)}</dt>
                  <dd>{r.ranges.join(', ')}</dd>
                </div>
              ))}
            </dl>
          </div>
        )}
        <div>
          <p className="rst-footer-heading">{ctx.t('contact.heading')}</p>
          <ContactButtons ctx={ctx} placement="footer" />
        </div>
      </div>
      <div className="container rst-dim small rst-copy">
        © {new Date().getFullYear()} {site.name}. {ctx.t('footer.rights')}
      </div>
    </footer>
  )
}
