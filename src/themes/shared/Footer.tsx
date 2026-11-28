import type { PageContext } from '@/i18n/server'
import { resolveTheme } from '..'

export function Footer({ ctx }: { ctx: PageContext }) {
  const { site } = ctx
  const { ContactButtons } = resolveTheme(site.theme).components
  return (
    <footer className="site-footer">
      <div className="container footer-inner">
        <div>
          <strong>{site.name}</strong>
          {site.tagline && <p>{site.tagline}</p>}
          {site.footerText && <p className="muted">{site.footerText}</p>}
        </div>
        <address>
          {site.address && <span>{site.address}</span>}
          <ContactButtons ctx={ctx} placement="footer" />
        </address>
      </div>
      <div className="container muted small">
        © {new Date().getFullYear()} {site.name}. {ctx.t('footer.rights')}
      </div>
    </footer>
  )
}
