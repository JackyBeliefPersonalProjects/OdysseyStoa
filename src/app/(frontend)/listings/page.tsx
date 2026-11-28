import type { Metadata } from 'next'
import Link from 'next/link'
import type { Where } from 'payload'
import { ListingCards, fetchListings } from '@/components/ListingGrid'
import type { ListingFieldDefinition } from '@/listing-fields/types'
import { attributeWhere } from '@/lib/attribute-query'
import { getPayloadClient, getSite } from '@/lib/payload'
import { odyssey } from '@/odyssey'

export const metadata: Metadata = { title: 'Browse' }

type Search = Record<string, string | string[] | undefined>
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? ''

export default async function ListingsIndex({ searchParams }: { searchParams: Promise<Search> }) {
  const sp = await searchParams
  const payload = await getPayloadClient()
  const [site, types, categories] = await Promise.all([
    getSite(),
    payload.find({ collection: 'listing-types', limit: 100, depth: 0 }),
    payload.find({ collection: 'categories', limit: 200, depth: 0, sort: 'order' }),
  ])

  const type = types.docs.find((t) => t.slug === one(sp.type))
  const category = categories.docs.find((c) => c.slug === one(sp.category))
  const q = one(sp.q).slice(0, 100)
  const page = Math.max(1, Number(one(sp.page)) || 1)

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
        ...customWhere,
      ],
    },
    12,
    page,
  )

  const heading = type?.pluralLabel || type?.title || 'Browse'

  return (
    <section className="section container">
      <h1>{heading}</h1>
      <form className="filters" method="get">
        <input type="search" name="q" placeholder="Search" defaultValue={q} />
        <select name="type" defaultValue={type?.slug ?? ''}>
          <option value="">All types</option>
          {types.docs.map((t) => (
            <option key={t.id} value={t.slug ?? ''}>
              {t.title}
            </option>
          ))}
        </select>
        <select name="category" defaultValue={category?.slug ?? ''}>
          <option value="">All categories</option>
          {categories.docs.map((c) => (
            <option key={c.id} value={c.slug ?? ''}>
              {c.title}
            </option>
          ))}
        </select>
        {filterDefs.map((def) =>
          def.options?.length || def.type === 'boolean' ? (
            <select key={def.name} name={`f_${def.name}`} defaultValue={one(sp[`f_${def.name}`])}>
              <option value="">{def.label}: any</option>
              {(def.type === 'boolean'
                ? [
                    { label: 'Yes', value: 'true' },
                    { label: 'No', value: 'false' },
                  ]
                : def.options!
              ).map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
          ) : (
            <input key={def.name} name={`f_${def.name}`} placeholder={def.label} defaultValue={one(sp[`f_${def.name}`])} />
          ),
        )}
        <button className="button" type="submit">
          Filter
        </button>
      </form>

      <ListingCards listings={result.docs} themeId={site.theme} />

      {result.totalPages > 1 && (
        <nav className="pagination" aria-label="Pagination">
          {Array.from({ length: result.totalPages }, (_, i) => i + 1).map((n) => {
            const params = new URLSearchParams(Object.entries(sp).map(([k, v]) => [k, one(v)]))
            params.set('page', String(n))
            return (
              <Link key={n} href={`/listings?${params}`} aria-current={n === page ? 'page' : undefined}>
                {n}
              </Link>
            )
          })}
        </nav>
      )}
    </section>
  )
}
