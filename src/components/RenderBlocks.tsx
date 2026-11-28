import type React from 'react'
import Link from 'next/link'
import { extensionBlockRenderers } from '@/extensions/frontend'
import { mediaUrl } from '@/lib/payload'
import type { Page } from '@/payload-types'
import { InquiryForm } from './InquiryForm'
import { fetchListings, ListingCards } from './ListingGrid'
import { RichText } from './RichText'

type AnyBlock = NonNullable<Page['layout']>[number]
type BlockOf<T extends AnyBlock['blockType']> = Extract<AnyBlock, { blockType: T }>

const idOf = (v: unknown) => (v && typeof v === 'object' ? (v as { id: number }).id : (v as number | undefined))

function Hero({ block }: { block: BlockOf<'hero'> }) {
  const bg = mediaUrl(block.image, 'hero')
  return (
    <section className={`hero${bg ? ' has-image' : ''}`} style={bg ? { backgroundImage: `url(${bg})` } : undefined}>
      <div className="container">
        <h1>{block.heading}</h1>
        {block.subheading && <p className="lead">{block.subheading}</p>}
        {block.ctaHref && block.ctaLabel && (
          <Link className="button" href={block.ctaHref}>
            {block.ctaLabel}
          </Link>
        )}
      </div>
    </section>
  )
}

async function ListingGridSection({ block, themeId }: { block: BlockOf<'listingGrid'>; themeId?: string | null }) {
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
    block.limit ?? 6,
  )
  return (
    <section className="section container">
      {block.heading && <h2>{block.heading}</h2>}
      <ListingCards listings={docs} themeId={themeId} />
    </section>
  )
}

/** Renders Page blocks. Unknown block types fall back to extension renderers. */
export function RenderBlocks({ blocks, themeId }: { blocks?: Page['layout']; themeId?: string | null }) {
  if (!blocks?.length) return null
  return (
    <>
      {blocks.map((block, i) => {
        const key = block.id ?? i
        switch (block.blockType) {
          case 'hero':
            return <Hero key={key} block={block} />
          case 'content':
            return (
              <section key={key} className="section container narrow">
                <RichText data={block.body} />
              </section>
            )
          case 'listingGrid':
            return <ListingGridSection key={key} block={block} themeId={themeId} />
          case 'cta':
            return (
              <section key={key} className="section cta">
                <div className="container narrow center">
                  <h2>{block.heading}</h2>
                  {block.text && <p className="lead">{block.text}</p>}
                  {block.buttonHref && block.buttonLabel && (
                    <Link className="button" href={block.buttonHref}>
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
                <InquiryForm heading={block.heading} />
              </section>
            )
          default: {
            const type = (block as { blockType: string }).blockType
            const Custom = extensionBlockRenderers[type] as React.ComponentType<{ block: Record<string, unknown> }> | undefined
            return Custom ? <Custom key={key} block={block as Record<string, unknown>} /> : null
          }
        }
      })}
    </>
  )
}
