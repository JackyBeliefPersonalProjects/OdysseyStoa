import type { Metadata } from 'next'
import type React from 'react'
import { LOCALE_META } from '@/i18n/config'
import { getPageContext } from '@/i18n/server'
import { mediaUrl, siteUrl } from '@/lib/payload'
import { resolveTheme } from '@/themes'
import '../styles.css'

export const dynamic = 'force-dynamic'

type Props = { params: Promise<{ locale: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { site } = await getPageContext((await params).locale)
  const og = mediaUrl(site.ogImage)
  return {
    metadataBase: new URL(siteUrl(site)),
    title: { default: site.metaTitle || site.name, template: `%s · ${site.name}` },
    description: site.metaDescription || site.tagline || undefined,
    openGraph: { siteName: site.name, type: 'website', images: og ? [og] : undefined },
  }
}

export default async function RootLayout({ children, params }: Props & { children: React.ReactNode }) {
  const ctx = await getPageContext((await params).locale)
  const theme = resolveTheme(ctx.site.theme)
  const { Header, Footer } = theme.components
  const style = ctx.site.accentColor ? ({ '--accent': ctx.site.accentColor } as React.CSSProperties) : undefined
  const meta = LOCALE_META[ctx.locale]

  return (
    <html lang={meta.hreflang} dir={meta.dir}>
      <head>
        {theme.stylesheets?.map((href) => (
          <link key={href} rel="stylesheet" href={href} />
        ))}
      </head>
      <body className={theme.className} style={style}>
        <Header ctx={ctx} />
        <main>{children}</main>
        <Footer ctx={ctx} />
      </body>
    </html>
  )
}
