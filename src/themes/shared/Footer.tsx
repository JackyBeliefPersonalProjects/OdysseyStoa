import type { Site } from '@/payload-types'

export function Footer({ site }: { site: Site }) {
  return (
    <footer className="site-footer">
      <div className="container footer-inner">
        <div>
          <strong>{site.name}</strong>
          {site.tagline && <p>{site.tagline}</p>}
          {site.footerText && <p className="muted">{site.footerText}</p>}
        </div>
        <address>
          {site.email && <a href={`mailto:${site.email}`}>{site.email}</a>}
          {site.phone && <a href={`tel:${site.phone.replace(/\s+/g, '')}`}>{site.phone}</a>}
          {site.address && <span>{site.address}</span>}
        </address>
        {!!site.social?.length && (
          <ul className="social">
            {site.social.map((s) => (
              <li key={s.id ?? s.url}>
                <a href={s.url} rel="noopener noreferrer" target="_blank">
                  {s.platform}
                </a>
              </li>
            ))}
          </ul>
        )}
      </div>
      <div className="container muted small">© {new Date().getFullYear()} {site.name}</div>
    </footer>
  )
}
