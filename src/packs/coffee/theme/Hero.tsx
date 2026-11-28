import Link from 'next/link'
import type { PageContext } from '@/i18n/server'
import { heroContent } from '@/themes/shared/Hero'
import type { BlockOf } from '@/themes/types'

/** Split hero: words on the left, a big warm photo on the right (stacked on phones). */
export function Hero({ ctx, block }: { ctx: PageContext; block: BlockOf<'hero'> }) {
  const content = heroContent(ctx, block)
  const img = content.imageUrl
  const alt = content.image?.alt ?? ''
  return (
    <section className="rst-hero">
      <div className="container rst-hero-inner">
        <div className="rst-hero-text">
          <p className="rst-eyebrow">
            {ctx.site.name}
            {ctx.branches.length > 1 && ctx.branch ? ` · ${ctx.branch.title}` : ''}
          </p>
          <h1>{content.heading}</h1>
          {content.subheading && <p className="lead">{content.subheading}</p>}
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
