import type { Metadata } from 'next'
import Link from 'next/link'
import type { Where } from 'payload'
import { ListingCards } from '@/components/ListingGrid'
import { alternates, getPageContext } from '@/i18n/server'
import type { ListingFieldDefinition } from '@/listing-fields/types'
import { attributeWhere } from '@/lib/attribute-query'
import { fetchListings } from '@/lib/content'
import { getPayloadClient } from '@/lib/payload'
import { odyssey } from '@/odyssey'

type Search = Record<string, string | string[] | undefined>
type Props = { params: Promise<{ locale: string }>; searchParams: Promise<Search> }
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? ''

const UPCOMING: Where = { comingSoon: { equals: true } }
/** Everything not marked "Coming soon" (listings saved before the field existed have no value). */
const ONLINE: Where = { or: [{ comingSoon: { equals: false } }, { comingSoon: { exists: false } }] }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const ctx = await getPageContext((await params).locale)
  return { title: ctx.t('listings.title'), alternates: alternates(ctx, '/listings') }
}

export default async function ListingsIndex({ params, searchParams }: Props) {
  const [ctx, sp] = await Promise.all([getPageContext((await params).locale), searchParams])
  const { t, locale } = ctx
  const payload = await getPayloadClient()
  const [types, categories] = await Promise.all([
    payload.find({ collection: 'listing-types', limit: 100, depth: 0, locale }),
    payload.find({ collection: 'categories', limit: 200, depth: 0, sort: 'order', locale }),
  ])

  const type = types.docs.find((ty) => ty.slug === one(sp.type))
  const category = categories.docs.find((c) => c.slug === one(sp.category))
  const q = one(sp.q).slice(0, 100)
  const page = Math.max(1, Number(one(sp.page)) || 1)

  // Status filter: "online" (already available) or "upcoming" (marked Coming soon). The picker is
  // only shown when the site has something upcoming, so other sites keep a short filter bar.
  const status = one(sp.status) === 'online' || one(sp.status) === 'upcoming' ? one(sp.status) : ''
  const hasUpcoming =
    Boolean(status) ||
    (await fetchListings(UPCOMING, { locale, limit: 1, branch: ctx.branch })).totalDocs > 0

  // Custom-field filters (f_<name>) only apply once a type is chosen.
  const filterDefs = ((type?.fields ?? []) as ListingFieldDefinition[]).filter((d) => {
    const mode = odyssey.listingFieldTypes.get(d.type)?.filterMode
    return d.filterable && mode && mode !== 'none'
  })
  const customWhere: Where[] = filterDefs.flatMap((def) => {
    const raw = one(sp[`f_${def.name}`])
    if (!raw) return []
    const ft = odyssey.listingFieldTypes.get(def.type)!
    const parsed = ft.parse(def.type === 'multiSelect' ? [raw] : raw, def)
    if (!parsed.ok) return []
    const value = Array.isArray(parsed.value) ? parsed.value[0] : parsed.value
    return [attributeWhere(payload, def.name, value, ft.filterMode === 'contains' ? 'contains' : 'equals')]
  })

  const result = await fetchListings(
    {
      and: [
        ...(type ? [{ listingType: { equals: type.id } }] : []),
        ...(category ? [{ categories: { contains: category.id } }] : []),
        ...(q ? [{ title: { like: q } }] : []),
        ...(status === 'upcoming' ? [UPCOMING] : status === 'online' ? [ONLINE] : []),
        ...customWhere,
      ],
    },
    { locale, limit: 12, page, branch: ctx.branch },
  )

  const heading = type?.pluralLabel || type?.title || t('listings.title')

  return (
    <section className="section container">
      <h1>{heading}</h1>
      <form className="filters" method="get" action={ctx.href('/listings')}>
        <input type="search" name="q" placeholder={t('listings.search')} aria-label={t('listings.search')} defaultValue={q} />
        {/* With a single type there is nothing to choose, so keep it as a hidden value. */}
        {types.docs.length > 1 ? (
          <select name="type" defaultValue={type?.slug ?? ''} aria-label={t('listings.allTypes')}>
            <option value="">{t('listings.allTypes')}</option>
            {types.docs.map((ty) => (
              <option key={ty.id} value={ty.slug ?? ''}>
                {ty.title}
              </option>
            ))}
          </select>
        ) : (
          type && <input type="hidden" name="type" value={type.slug ?? ''} />
        )}
        {categories.docs.length > 0 && (
          <select name="category" defaultValue={category?.slug ?? ''} aria-label={t('listings.allCategories')}>
            <option value="">{t('listings.allCategories')}</option>
            {categories.docs.map((c) => (
              <option key={c.id} value={c.slug ?? ''}>
                {c.title}
              </option>
            ))}
          </select>
        )}
        {hasUpcoming && (
          <select name="status" defaultValue={status} aria-label={t('listings.status.any')}>
            <option value="">{t('listings.status.any')}</option>
            <option value="online">{t('listings.status.online')}</option>
            <option value="upcoming">{t('listing.comingSoon')}</option>
          </select>
        )}
        {filterDefs.map((def) =>
          def.options?.length || def.type === 'boolean' ? (
            <select key={def.name} name={`f_${def.name}`} defaultValue={one(sp[`f_${def.name}`])} aria-label={def.label}>
              <option value="">{t('listings.any', { label: def.label })}</option>
              {(def.type === 'boolean'
                ? [
                    { label: t('common.yes'), value: 'true' },
                    { label: t('common.no'), value: 'false' },
                  ]
                : def.options!
              ).map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
          ) : (
            <input key={def.name} name={`f_${def.name}`} placeholder={def.label} aria-label={def.label} defaultValue={one(sp[`f_${def.name}`])} />
          ),
        )}
        <button className="button" type="submit">
          {t('listings.filter')}
        </button>
      </form>

      <ListingCards ctx={ctx} listings={result.docs} />

      {result.totalPages > 1 && (
        <nav className="pagination" aria-label={t('listings.pagination')}>
          {Array.from({ length: result.totalPages }, (_, i) => i + 1).map((n) => {
            const qs = new URLSearchParams(Object.entries(sp).map(([k, v]) => [k, one(v)]))
            qs.set('page', String(n))
            return (
              <Link key={n} href={`${ctx.href('/listings')}?${qs}`} aria-current={n === page ? 'page' : undefined}>
                {n}
              </Link>
            )
          })}
        </nav>
      )}
    </section>
  )
}
