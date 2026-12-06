import { withoutBlanks } from '@/lib/blank'
import type React from 'react'
import Link from 'next/link'
import { extensionBlockRenderers } from '@/extensions/frontend'
import type { PageContext } from '@/i18n/server'
import { fetchListings, getSpotlightItems, getTeamMembers } from '@/lib/content'
import type { Page } from '@/payload-types'
import { resolveTheme } from '@/themes'
import type { BlockOf } from '@/themes/types'
import { InquiryForm } from './InquiryForm'
import { turnstileSiteKey } from '@/lib/turnstile'
import { inquiryLabels } from './inquiry-labels'
import { ListingCards } from './ListingGrid'
import { RichText } from './RichText'

const idOf = (v: unknown) => (v && typeof v === 'object' ? (v as { id: number }).id : (v as number | undefined))

async function ListingGridSection({ ctx, block }: { ctx: PageContext; block: BlockOf<'listingGrid'> }) {
  const typeId = idOf(block.listingType)
  const catId = idOf(block.category)
  const { docs } = await fetchListings(
    {
      and: [
        ...(typeId ? [{ listingType: { equals: typeId } }] : []),
        ...(catId ? [{ categories: { contains: catId } }] : []),
        ...(block.featuredOnly ? [{ featured: { equals: true } }] : []),
      ],
    },
    { locale: ctx.locale, limit: block.limit ?? 6, branch: ctx.branch },
  )
  return (
    <section className="section container">
      {block.heading && <h2>{block.heading}</h2>}
      <ListingCards ctx={ctx} listings={docs} />
    </section>
  )
}

async function SpotlightSection({ ctx, block }: { ctx: PageContext; block: BlockOf<'spotlight'> }) {
  const { Spotlight } = resolveTheme(ctx.site.theme).components
  const items = await getSpotlightItems({ locale: ctx.locale, limit: block.limit ?? 6, fillWithFeatured: block.fillWithFeatured ?? true, branch: ctx.branch })
  return <Spotlight ctx={ctx} items={items} heading={block.heading} variant={block.variant ?? 'theme'} />
}

async function TeamSection({ ctx, block }: { ctx: PageContext; block: BlockOf<'team'> }) {
  const { Team } = resolveTheme(ctx.site.theme).components
  const members = await getTeamMembers({ locale: ctx.locale, limit: block.limit ?? 4, branch: ctx.branch })
  return <Team ctx={ctx} members={members} heading={block.heading} intro={block.intro} />
}

/** Renders Page blocks with the active theme. Unknown block types fall back to extension renderers. */
export function RenderBlocks({ ctx, blocks }: { ctx: PageContext; blocks?: Page['layout'] }) {
  if (!blocks?.length) return null
  const theme = resolveTheme(ctx.site.theme).components
  return (
    <>
      {blocks.map(withoutBlanks).map((block, i) => {
        const key = block.id ?? i
        switch (block.blockType) {
          case 'hero':
            return <theme.Hero key={key} ctx={ctx} block={block} />
          case 'spotlight':
            return <SpotlightSection key={key} ctx={ctx} block={block} />
          case 'team':
            return <TeamSection key={key} ctx={ctx} block={block} />
          case 'content':
            return (
              <section key={key} className="section container narrow">
                <RichText data={block.body} />
              </section>
            )
          case 'listingGrid':
            return <ListingGridSection key={key} ctx={ctx} block={block} />
          case 'cta':
            return (
              <section key={key} className="section cta">
                <div className="container narrow center">
                  <h2>{block.heading}</h2>
                  {block.text && <p className="lead">{block.text}</p>}
                  {block.buttonHref && block.buttonLabel && (
                    <Link className="button" href={ctx.href(block.buttonHref)}>
                      {block.buttonLabel}
                    </Link>
                  )}
                </div>
              </section>
            )
          case 'contactForm':
            return (
              <section key={key} className="section container narrow">
                {block.intro && <p className="lead">{block.intro}</p>}
                <InquiryForm
                  locale={ctx.locale}
                  labels={inquiryLabels(ctx.t)}
                  heading={block.heading ?? ctx.t('inquiry.heading')}
                  turnstileSiteKey={turnstileSiteKey()}
                />
              </section>
            )
          case 'contactButtons':
            return (
              <section key={key} className="section container narrow">
                {block.heading && <h2>{block.heading}</h2>}
                {block.intro && <p className="lead">{block.intro}</p>}
                <theme.ContactButtons ctx={ctx} />
              </section>
            )
          case 'visit':
            return <theme.Visit key={key} ctx={ctx} heading={block.heading} note={block.note} />
          default: {
            const type = (block as { blockType: string }).blockType
            const Custom = extensionBlockRenderers[type] as
              | React.ComponentType<{ block: Record<string, unknown>; ctx: PageContext }>
              | undefined
            return Custom ? <Custom key={key} ctx={ctx} block={block as Record<string, unknown>} /> : null
          }
        }
      })}
    </>
  )
}
