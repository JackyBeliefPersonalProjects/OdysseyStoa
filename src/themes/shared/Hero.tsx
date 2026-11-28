import Link from 'next/link'
import type { PageContext } from '@/i18n/server'
import { mediaUrl } from '@/lib/payload'
import type { BlockOf } from '../types'

export function Hero({ ctx, block }: { ctx: PageContext; block: BlockOf<'hero'> }) {
  const bg = mediaUrl(block.image, 'hero')
  return (
    <section className={`hero${bg ? ' has-image' : ''}`} style={bg ? { backgroundImage: `url(${bg})` } : undefined}>
      <div className="container">
        <h1>{block.heading}</h1>
        {block.subheading && <p className="lead">{block.subheading}</p>}
        {block.ctaHref && block.ctaLabel && (
          <Link className="button" href={ctx.href(block.ctaHref)}>
            {block.ctaLabel}
          </Link>
        )}
      </div>
    </section>
  )
}
