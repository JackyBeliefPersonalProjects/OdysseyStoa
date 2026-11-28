import type { Metadata } from 'next'
import type React from 'react'
import { getSite, mediaUrl, siteUrl } from '@/lib/payload'
import { resolveTheme } from '@/themes'
import './styles.css'

export const dynamic = 'force-dynamic'

export async function generateMetadata(): Promise<Metadata> {
  const site = await getSite()
  const og = mediaUrl(site.ogImage)
  return {
    metadataBase: new URL(siteUrl(site)),
    title: { default: site.metaTitle || site.name, template: `%s · ${site.name}` },
    description: site.metaDescription || site.tagline || undefined,
    openGraph: { siteName: site.name, type: 'website', images: og ? [og] : undefined },
  }
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const site = await getSite()
  const theme = resolveTheme(site.theme)
  const { Header, Footer } = theme.components
  const style = site.accentColor ? ({ '--accent': site.accentColor } as React.CSSProperties) : undefined

  return (
    <html lang="en">
      <body className={theme.className} style={style}>
        <Header site={site} />
        <main>{children}</main>
        <Footer site={site} />
      </body>
    </html>
  )
}
