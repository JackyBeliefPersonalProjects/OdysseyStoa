import { OpenNow } from '@/components/OpenNow'
import { openNowLabels } from '@/components/time-labels'
import type { PageContext } from '@/i18n/server'
import { directionsHref } from '@/themes/shared/Visit'

/** Slim bar above the header: open now, the street address and a directions link. */
export function TopBar({ ctx }: { ctx: PageContext }) {
  const b = ctx.site.business ?? {}
  const directions = directionsHref(b)
  if (!b.openingHours?.length && !b.streetAddress) return null
  return (
    <div className="rst-topbar">
      <div className="container rst-topbar-inner">
        {!!b.openingHours?.length && (
          <OpenNow hours={b.openingHours} timeZone={b.timeZone || 'America/New_York'} intl={ctx.fmt.intl} labels={openNowLabels(ctx.t)} />
        )}
        {b.streetAddress &&
          (directions ? (
            <a href={directions} target="_blank" rel="noopener noreferrer" className="rst-address">
              {[b.streetAddress, b.locality].filter(Boolean).join(', ')}
            </a>
          ) : (
            <span className="rst-address">{[b.streetAddress, b.locality].filter(Boolean).join(', ')}</span>
          ))}
      </div>
    </div>
  )
}
