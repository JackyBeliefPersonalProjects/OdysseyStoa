import Link from 'next/link'
import type { Site } from '@/payload-types'
import { mediaUrl } from '@/lib/payload'

export function Header({ site }: { site: Site }) {
  const logo = mediaUrl(site.logo, 'thumbnail')
  const nav = site.navigation?.length ? site.navigation : [{ label: 'Browse', href: '/listings', id: 'browse' }]
  return (
    <header className="site-header">
      <div className="container header-inner">
        <Link href="/" className="brand">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {logo ? <img src={logo} alt={site.name} className="brand-logo" /> : <span>{site.name}</span>}
        </Link>
        <nav aria-label="Main">
          {nav.map((item) => (
            <Link key={item.id ?? item.href} href={item.href}>
              {item.label}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  )
}
