import Link from 'next/link'
import type { PageContext } from '@/i18n/server'
import { heroContent } from '@/themes/shared/Hero'
import type { BlockOf } from '@/themes/types'
import { Promises } from './Promises'

/** Full-bleed stage: the picture behind a soft veil of light, big words, one clear button. */
export function Hero({ ctx, block }: { ctx: PageContext; block: BlockOf<'hero'> }) {
  const content = heroContent(ctx, block)
  const city = ctx.site.business?.locality
  return (
    <section className="mm-hero">
      {content.imageUrl && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          className="mm-hero-img"
          src={content.imageUrl}
          alt={content.image?.alt ?? ''}
          fetchPriority="high"
        />
      )}
      <div className="mm-hero-veil" aria-hidden="true" />
      <div className="container mm-hero-inner">
        <p className="mm-eyebrow">
          {ctx.site.name}
          {city ? ` · ${city}` : ''}
        </p>
        <h1>{content.heading}</h1>
        {content.subheading && <p className="lead">{content.subheading}</p>}
        {block.ctaHref && block.ctaLabel && (
          <p className="mm-hero-actions">
            <Link className="button" href={ctx.href(block.ctaHref)}>
              {block.ctaLabel}
            </Link>
          </p>
        )}
        <Promises ctx={ctx} />
      </div>
    </section>
  )
}
