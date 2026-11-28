import Link from 'next/link'
import { AutoScroll } from '@/components/AutoScroll'
import { autoScrollLabels } from '@/components/autoscroll-labels'
import { Countdown } from '@/components/Countdown'
import { countdownLabels } from '@/components/time-labels'
import type { PageContext } from '@/i18n/server'
import type { SpotlightItem } from '@/lib/content'
import type { SpotlightVariant } from '../types'

const linkOf = (ctx: PageContext, item: SpotlightItem) => (item.href ? ctx.href(item.href) : null)

/** Default headline area: cards, a slowly auto-advancing scroll-snap carousel, or a slim banner strip. */
export function Spotlight({
  ctx,
  items,
  heading,
  variant,
}: {
  ctx: PageContext
  items: SpotlightItem[]
  heading?: string | null
  variant: SpotlightVariant | 'theme'
}) {
  if (!items.length) return null
  const style: SpotlightVariant = variant === 'theme' ? 'cards' : variant
  const title = heading ?? ctx.t('spotlight.heading')

  if (style === 'banner') {
    return (
      <section className="spotlight spotlight-banner" aria-label={title}>
        <div className="container spotlight-strip">
          {items.map((item) => {
            const href = linkOf(ctx, item)
            const body = (
              <>
                {item.badge && <span className="badge">{item.badge}</span>}
                <strong>{item.heading}</strong>
                {item.text && <span className="muted"> {item.text}</span>}
              </>
            )
            return (
              <div key={item.key} className="spotlight-pill">
                {href ? <Link href={href}>{body}</Link> : body}
              </div>
            )
          })}
        </div>
      </section>
    )
  }

  const cards = items.map((item) => {
    const href = linkOf(ctx, item)
    const img = item.image?.sizes?.[style === 'carousel' ? 'hero' : 'card']?.url || item.image?.url
    const inner = (
      <>
        <div className="card-media">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {img ? <img src={img} alt={item.image?.alt || item.heading} loading="lazy" /> : <div className="card-placeholder" />}
          {item.badge && <span className="badge on-media">{item.badge}</span>}
        </div>
        <div className="card-body">
          <h3>{item.heading}</h3>
          {item.text && <p className="muted">{item.text}</p>}
          {item.endsAt && <Countdown until={item.endsAt} labels={countdownLabels(ctx.t)} />}
          {item.linkLabel && <span className="text-link">{item.linkLabel} →</span>}
        </div>
      </>
    )
    return (
      <article key={item.key} className="card spotlight-item">
        {href ? (
          <Link href={href} className="card-link">
            {inner}
          </Link>
        ) : (
          inner
        )}
      </article>
    )
  })

  return (
    <section className={`section spotlight spotlight-${style}`}>
      <div className="container">
        {title && <h2>{title}</h2>}
        {style === 'carousel' ? (
          <AutoScroll className="spotlight-track" labels={autoScrollLabels(ctx.t)} intervalMs={6000}>
            {cards}
          </AutoScroll>
        ) : (
          <div className="grid">{cards}</div>
        )}
      </div>
    </section>
  )
}
