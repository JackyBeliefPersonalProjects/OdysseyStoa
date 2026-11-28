import Link from 'next/link'
import type { PageContext } from '@/i18n/server'
import type { Listing } from '@/payload-types'
import { ListingCards } from '@/components/ListingGrid'

export function HomeFallback({ ctx, listings }: { ctx: PageContext; listings: Listing[] }) {
  return (
    <>
      <section className="hero">
        <div className="container">
          <h1>{ctx.site.name}</h1>
          {ctx.site.tagline && <p className="lead">{ctx.site.tagline}</p>}
          <Link className="button" href={ctx.href('/listings')}>
            {ctx.t('nav.browse')}
          </Link>
        </div>
      </section>
      <section className="section container">
        <ListingCards ctx={ctx} listings={listings} />
        <p className="muted small">{ctx.t('home.tip')}</p>
      </section>
    </>
  )
}
