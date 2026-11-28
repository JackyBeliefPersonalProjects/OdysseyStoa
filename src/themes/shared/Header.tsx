import Link from 'next/link'
import type { PageContext } from '@/i18n/server'
import { mediaUrl } from '@/lib/payload'
import { resolveTheme } from '..'
import { BranchSwitcher } from './BranchSwitcher'
import { LanguageSwitcher } from './LanguageSwitcher'

export function Header({ ctx }: { ctx: PageContext }) {
  const { site } = ctx
  const { ContactButtons } = resolveTheme(site.theme).components
  const logo = mediaUrl(site.logo, 'thumbnail')
  const nav = site.navigation?.length ? site.navigation : [{ label: ctx.t('nav.browse'), href: '/listings', id: 'browse' }]
  return (
    <header className="site-header">
      <div className="container header-inner">
        <Link href={ctx.href('/')} className="brand">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {logo ? <img src={logo} alt={site.name} className="brand-logo" /> : <span>{site.name}</span>}
        </Link>
        <nav aria-label="Main">
          {nav.map((item) => (
            <Link key={item.id ?? item.href} href={ctx.href(item.href)}>
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="header-tools">
          <ContactButtons ctx={ctx} placement="header" compact />
          <BranchSwitcher ctx={ctx} />
          <LanguageSwitcher ctx={ctx} />
        </div>
      </div>
    </header>
  )
}
