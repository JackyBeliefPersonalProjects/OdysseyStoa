import Link from 'next/link'
import { ListingCards, fetchListings } from '@/components/ListingGrid'
import { RenderBlocks } from '@/components/RenderBlocks'
import { getSite } from '@/lib/payload'
import { findPageBySlug } from './[slug]/page'

export default async function HomePage() {
  const [site, page] = await Promise.all([getSite(), findPageBySlug('home')])
  if (page) return <RenderBlocks blocks={page.layout} themeId={site.theme} />

  // No "home" page yet: show a sensible default so a fresh install isn't blank.
  const { docs } = await fetchListings({}, 6)
  return (
    <>
      <section className="hero">
        <div className="container">
          <h1>{site.name}</h1>
          {site.tagline && <p className="lead">{site.tagline}</p>}
          <Link className="button" href="/listings">
            Browse
          </Link>
        </div>
      </section>
      <section className="section container">
        <ListingCards listings={docs} themeId={site.theme} />
        <p className="muted small">
          Tip: create a page with the slug <code>home</code> in the <Link href="/admin">admin</Link> to design this page.
        </p>
      </section>
    </>
  )
}
