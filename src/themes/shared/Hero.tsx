import Link from 'next/link'
import type { PageContext } from '@/i18n/server'
import { mediaUrl } from '@/lib/payload'
import type { BlockOf } from '../types'

/** A hero's words and image; the current branch's welcome text and photo take precedence. */
export const heroContent = (ctx: PageContext, block: BlockOf<'hero'>) => {
  const b = ctx.branch
  const image = (b?.heroImage && typeof b.heroImage === 'object' ? b.heroImage : null) ?? (typeof block.image === 'object' ? block.image : null)
  return {
    heading: b?.headline || block.heading,
    subheading: b?.intro || block.subheading,
    image,
    imageUrl: mediaUrl(image, 'hero'),
  }
}

export function Hero({ ctx, block }: { ctx: PageContext; block: BlockOf<'hero'> }) {
  const content = heroContent(ctx, block)
  const bg = content.imageUrl
  return (
    <section className={`hero${bg ? ' has-image' : ''}`} style={bg ? { backgroundImage: `url(${bg})` } : undefined}>
      <div className="container">
        <h1>{content.heading}</h1>
        {content.subheading && <p className="lead">{content.subheading}</p>}
        {block.ctaHref && block.ctaLabel && (
          <Link className="button" href={ctx.href(block.ctaHref)}>
            {block.ctaLabel}
          </Link>
        )}
      </div>
    </section>
  )
}
