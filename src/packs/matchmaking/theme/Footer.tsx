import type { PageContext } from '@/i18n/server'
import { dayName, weekRows } from '@/lib/opening-hours'
import { ContactButtons } from '@/themes/shared/ContactButtons'

/** Footer: who we are, the one address and hours, how to reach us, and the house rules. */
export function Footer({ ctx }: { ctx: PageContext }) {
  const { site } = ctx
  const b = site.business ?? {}
  const rows = weekRows(b.openingHours, ctx.fmt.intl)
  const address = [
    b.streetAddress,
    [b.locality, b.region, b.postalCode].filter(Boolean).join(', '),
  ].filter(Boolean)
  return (
    <footer className="site-footer mm-footer">
      <div className="container mm-footer-grid">
        <div>
          <p className="mm-footer-brand">{site.name}</p>
          {site.tagline && <p>{site.tagline}</p>}
          {!!address.length && (
            <address>
              {address.map((l) => (
                <span key={l}>{l}</span>
              ))}
            </address>
          )}
          {site.footerText && <p className="mm-dim small">{site.footerText}</p>}
        </div>
        {!!rows.length && (
          <div>
            <p className="mm-footer-heading">{ctx.t('visit.hours')}</p>
            <dl className="mm-hours">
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
          <p className="mm-footer-heading">{ctx.t('contact.heading')}</p>
          <ContactButtons ctx={ctx} placement="footer" />
        </div>
      </div>
      <div className="container mm-footer-rules">
        <p>{ctx.t('match.footerNote')}</p>
        <p className="mm-dim">{ctx.t('match.report')}</p>
        <p className="mm-dim small">
          © {new Date().getFullYear()} {site.name}. {ctx.t('footer.rights')}
        </p>
      </div>
    </footer>
  )
}
