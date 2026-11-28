import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { OpenNow } from '@/components/OpenNow'
import { openNowLabels } from '@/components/time-labels'
import { alternates, getPageContext } from '@/i18n/server'
import { LOCATIONS_PATH } from '@/lib/branches-shared'
import { mediaUrl } from '@/lib/payload'

type Props = { params: Promise<{ locale: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const ctx = await getPageContext((await params).locale)
  return { title: ctx.t('branch.heading'), alternates: alternates(ctx, LOCATIONS_PATH) }
}

/** All locations, each with its photo, address and live open/closed status. */
export default async function Locations({ params }: Props) {
  const ctx = await getPageContext((await params).locale)
  if (!ctx.branches.length) notFound()
  return (
    <section className="section container locations">
      <h1>{ctx.t('branch.heading')}</h1>
      <div className="grid">
        {ctx.branches.map((b) => {
          const img = mediaUrl(b.heroImage, 'card')
          const biz = b.business ?? {}
          return (
            <article key={b.id} className="card location-card">
              <a href={ctx.href(`${LOCATIONS_PATH}/${b.slug}`)} className="card-link">
                <div className="card-media">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  {img ? <img src={img} alt={b.title} loading="lazy" /> : <div className="card-placeholder" />}
                </div>
                <div className="card-body">
                  <h3>{b.title}</h3>
                  <p className="muted">{[biz.streetAddress, biz.locality].filter(Boolean).join(', ')}</p>
                  {!!biz.openingHours?.length && (
                    <OpenNow hours={biz.openingHours} timeZone={biz.timeZone || 'America/New_York'} intl={ctx.fmt.intl} labels={openNowLabels(ctx.t)} />
                  )}
                  <span className="text-link">{ctx.t('branch.view')} →</span>
                </div>
              </a>
            </article>
          )
        })}
      </div>
    </section>
  )
}
