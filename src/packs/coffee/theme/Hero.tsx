import Link from 'next/link'
import type { PageContext } from '@/i18n/server'
import { mediaUrl } from '@/lib/payload'
import type { BlockOf } from '@/themes/types'

/** Split hero: words on the left, a big warm photo on the right (stacked on phones). */
export function Hero({ ctx, block }: { ctx: PageContext; block: BlockOf<'hero'> }) {
  const img = mediaUrl(block.image, 'hero')
  const alt = block.image && typeof block.image === 'object' ? block.image.alt : ''
  return (
    <section className="rst-hero">
      <div className="container rst-hero-inner">
        <div className="rst-hero-text">
          <p className="rst-eyebrow">{ctx.site.name}</p>
          <h1>{block.heading}</h1>
          {block.subheading && <p className="lead">{block.subheading}</p>}
          {block.ctaHref && block.ctaLabel && (
            <Link className="button" href={ctx.href(block.ctaHref)}>
              {block.ctaLabel}
            </Link>
          )}
        </div>
        {img && (
          <div className="rst-hero-media">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={img} alt={alt} fetchPriority="high" />
          </div>
        )}
      </div>
    </section>
  )
}
