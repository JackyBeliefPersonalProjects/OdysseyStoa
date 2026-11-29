import Link from 'next/link'
import { AutoScroll } from '@/components/AutoScroll'
import { autoScrollLabels } from '@/components/autoscroll-labels'
import { Countdown } from '@/components/Countdown'
import { countdownLabels } from '@/components/time-labels'
import type { PageContext } from '@/i18n/server'
import type { SpotlightItem } from '@/lib/content'
import { Spotlight as SharedSpotlight } from '@/themes/shared/Spotlight'
import type { SpotlightVariant } from '@/themes/types'
import { profileOf } from './profile'

function Item({ ctx, item }: { ctx: PageContext; item: SpotlightItem }) {
  const href = item.href ? ctx.href(item.href) : null
  const img = item.image?.sizes?.hero?.url || item.image?.url
  const p = item.listing ? profileOf(ctx, item.listing) : null
  const body = (
    <>
      <div className="mm-spot-media">
        {img ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={img} alt={item.image?.alt || item.heading} loading="lazy" />
        ) : (
          <div className="card-placeholder" />
        )}
        {item.badge && <span className="mm-spot-badge">{item.badge}</span>}
        <div className="mm-spot-caption">
          <h3>
            {item.heading}
            {p?.age && <span className="mm-age">{p.age}</span>}
          </h3>
          {p?.line && <p className="mm-line">{p.line}</p>}
        </div>
      </div>
      {(item.text || item.endsAt || (item.linkLabel && href)) && (
        <div className="mm-spot-body">
          {item.text && <p>{item.text}</p>}
          {item.endsAt && (
            <Countdown
              until={item.endsAt}
              labels={countdownLabels(ctx.t)}
              className="mm-countdown"
            />
          )}
          {item.linkLabel && href && <span className="text-link">{item.linkLabel} →</span>}
        </div>
      )}
    </>
  )
  return href ? (
    <Link href={href} className="mm-spot">
      {body}
    </Link>
  ) : (
    <div className="mm-spot">{body}</div>
  )
}

/**
 * The headline area as a stage: a row of tall portraits under soft light, each with a badge
 * ("New this week", "Matchmaker's pick"), plus events such as a free mixer with a countdown.
 * With more picks than fit, the row moves on by itself. Editors can still pick another variant.
 */
export function Spotlight(props: {
  ctx: PageContext
  items: SpotlightItem[]
  heading?: string | null
  variant: SpotlightVariant | 'theme'
}) {
  const { ctx, items, heading, variant } = props
  if (variant !== 'theme') return <SharedSpotlight {...props} />
  if (!items.length) return null
  return (
    <section className="section mm-spotlight">
      <div className="container">
        <p className="mm-eyebrow">{ctx.site.name}</p>
        <h2>{heading ?? ctx.t('spotlight.heading')}</h2>
        <AutoScroll className="mm-spot-track" labels={autoScrollLabels(ctx.t)} intervalMs={4500}>
          {items.map((item) => (
            <Item key={item.key} ctx={ctx} item={item} />
          ))}
        </AutoScroll>
      </div>
    </section>
  )
}
