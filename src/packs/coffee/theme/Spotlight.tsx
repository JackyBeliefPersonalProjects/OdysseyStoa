import Link from 'next/link'
import { AutoScroll } from '@/components/AutoScroll'
import { autoScrollLabels } from '@/components/autoscroll-labels'
import { Countdown } from '@/components/Countdown'
import { countdownLabels } from '@/components/time-labels'
import type { PageContext } from '@/i18n/server'
import type { SpotlightItem } from '@/lib/content'
import { Spotlight as SharedSpotlight } from '@/themes/shared/Spotlight'
import type { SpotlightVariant } from '@/themes/types'
import { priceOf } from './price'

function Item({ ctx, item, feature }: { ctx: PageContext; item: SpotlightItem; feature?: boolean }) {
  const href = item.href ? ctx.href(item.href) : null
  const img = item.image?.sizes?.[feature ? 'hero' : 'card']?.url || item.image?.url
  const price = item.listing ? priceOf(ctx, item.listing) : null
  const body = (
    <>
      <div className="rst-spot-media">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {img ? <img src={img} alt={item.image?.alt || item.heading} loading={feature ? 'eager' : 'lazy'} /> : <div className="card-placeholder" />}
      </div>
      <div className="rst-spot-body">
        {item.badge && <span className="badge">{item.badge}</span>}
        <h3>{item.heading}</h3>
        {item.text && <p>{item.text}</p>}
        {item.endsAt && <Countdown until={item.endsAt} labels={countdownLabels(ctx.t)} className="rst-countdown" />}
        <div className="rst-spot-foot">
          {price && <span className="rst-price">{price}</span>}
          {item.linkLabel && href && <span className="text-link">{item.linkLabel} →</span>}
        </div>
      </div>
    </>
  )
  const cls = `rst-spot${feature ? ' rst-spot-feature' : ''}`
  return href ? (
    <Link href={href} className={cls}>
      {body}
    </Link>
  ) : (
    <div className={cls}>{body}</div>
  )
}

/** From this many side picks on, the side column scrolls through them by itself. */
const SCROLL_FROM = 3

/**
 * Roastery headline area: the first pick as a large feature (photo and story side by side), the
 * others as compact cards beside it, with a live countdown on limited offers. With many picks the
 * side column moves on by itself, one card every few seconds. Editors can still
 * pick carousel, cards or banner on the block.
 */
export function Spotlight(props: { ctx: PageContext; items: SpotlightItem[]; heading?: string | null; variant: SpotlightVariant | 'theme' }) {
  const { ctx, items, heading, variant } = props
  if (variant !== 'theme') return <SharedSpotlight {...props} />
  if (!items.length) return null
  const [first, ...rest] = items
  return (
    <section className="section rst-spotlight">
      <div className="container">
        <h2>{heading ?? ctx.t('spotlight.heading')}</h2>
        <div className={`rst-spot-layout${rest.length ? '' : ' single'}`}>
          <Item ctx={ctx} item={first} feature />
          {rest.length > 0 && rest.length < SCROLL_FROM && (
            <div className="rst-spot-rest">
              {rest.map((item) => (
                <Item key={item.key} ctx={ctx} item={item} />
              ))}
            </div>
          )}
          {rest.length >= SCROLL_FROM && (
            <div className="rst-spot-rest rst-spot-rest-scroll">
              <AutoScroll className="rst-spot-scroller" labels={autoScrollLabels(ctx.t)}>
                {rest.map((item) => (
                  <Item key={item.key} ctx={ctx} item={item} />
                ))}
              </AutoScroll>
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
