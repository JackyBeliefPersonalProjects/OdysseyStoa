import { OpenNow } from '@/components/OpenNow'
import { openNowLabels } from '@/components/time-labels'
import type { PageContext } from '@/i18n/server'
import { LOCATIONS_PATH } from '@/lib/branches-shared'
import { dayName, weekRows } from '@/lib/opening-hours'

/** Google Maps directions link from the business address, or its coordinates. */
export const directionsHref = (b: NonNullable<PageContext['site']['business']>) => {
  const address = [b.streetAddress, b.locality, b.region, b.postalCode].filter(Boolean).join(', ')
  if (address && b.streetAddress) return `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(address)}`
  if (typeof b.latitude === 'number' && typeof b.longitude === 'number') {
    return `https://www.google.com/maps/dir/?api=1&destination=${b.latitude},${b.longitude}`
  }
  return null
}

/** Address, "open now", weekly hours and a directions button, from Site → Business info. */
export function Visit({ ctx, heading, note }: { ctx: PageContext; heading?: string | null; note?: string | null }) {
  const b = ctx.site.business ?? {}
  const rows = weekRows(b.openingHours, ctx.fmt.intl)
  const intl = ctx.fmt.intl
  const directions = directionsHref(b)
  const addressLines = [b.streetAddress, [b.locality, b.region, b.postalCode].filter(Boolean).join(', ')].filter(Boolean)
  if (!rows.length && !b.streetAddress) return null
  return (
    <section className="section container visit">
      <h2>{heading || ctx.t('visit.heading')}</h2>
      <div className="visit-grid">
        <div>
          {!!b.openingHours?.length && (
            <OpenNow hours={b.openingHours} timeZone={b.timeZone || 'America/New_York'} intl={intl} labels={openNowLabels(ctx.t)} />
          )}
          {!!addressLines.length && (
            <address className="visit-address">
              {addressLines.map((l) => (
                <span key={l}>{l}</span>
              ))}
            </address>
          )}
          {directions && (
            <a className="button" href={directions} target="_blank" rel="noopener noreferrer">
              {ctx.t('visit.directions')}
            </a>
          )}
          {note && <p className="muted visit-note">{note}</p>}
        </div>
        {!!rows.length && (
          <table className="hours">
            <caption>{ctx.t('visit.hours')}</caption>
            <tbody>
              {rows.map((r) => (
                <tr key={r.day}>
                  <th scope="row">{dayName(r.day, intl, 'long')}</th>
                  <td>{r.ranges.join(', ')}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
      <OtherBranches ctx={ctx} />
    </section>
  )
}

/** Links to the other locations, under the current one's address and hours. */
export function OtherBranches({ ctx }: { ctx: PageContext }) {
  const others = ctx.branches.filter((b) => b.id !== ctx.branch?.id)
  if (!others.length) return null
  return (
    <div className="other-branches">
      <h3>{ctx.t('branch.other')}</h3>
      <ul>
        {others.map((b) => (
          <li key={b.id}>
            <a href={ctx.href(`${LOCATIONS_PATH}/${b.slug}`)}>
              <strong>{b.title}</strong>
              <span className="muted">{[b.business?.streetAddress, b.business?.locality].filter(Boolean).join(', ')}</span>
            </a>
          </li>
        ))}
      </ul>
    </div>
  )
}
