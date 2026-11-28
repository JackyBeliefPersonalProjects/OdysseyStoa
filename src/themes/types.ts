import type React from 'react'
import type { PageContext } from '@/i18n/server'
import type { SpotlightItem } from '@/lib/content'
import type { DisplayField } from '@/lib/listing-display'
import type { ContactPlacement } from '@/lib/contact-channels'
import type { Listing, ListingType, Page, TeamMember } from '@/payload-types'

type AnyBlock = NonNullable<Page['layout']>[number]
export type BlockOf<T extends AnyBlock['blockType']> = Extract<AnyBlock, { blockType: T }>

export type SpotlightVariant = 'carousel' | 'cards' | 'banner'

export interface ListingDetailProps {
  ctx: PageContext
  listing: Listing
  listingType: ListingType | null
  facts: DisplayField[]
  /** Ready-made pieces the detail layout places where it wants. */
  slots: {
    description: React.ReactNode
    inquiryForm: React.ReactNode
    contact: React.ReactNode
  }
}

/**
 * Every front-end piece a theme can replace. A theme supplies only what it changes; the rest
 * comes from `src/themes/shared/`. Each receives the page context (locale, site, `t`, `href`).
 */
export interface ThemeComponents {
  Header: React.ComponentType<{ ctx: PageContext }>
  Footer: React.ComponentType<{ ctx: PageContext }>
  /** Homepage when no page with slug "home" exists. */
  HomeFallback: React.ComponentType<{ ctx: PageContext; listings: Listing[] }>
  Hero: React.ComponentType<{ ctx: PageContext; block: BlockOf<'hero'> }>
  /** The headline area. `variant` is the editor's choice; "theme" means the theme decides. */
  Spotlight: React.ComponentType<{ ctx: PageContext; items: SpotlightItem[]; heading?: string | null; variant: SpotlightVariant | 'theme' }>
  ListingCard: React.ComponentType<{ ctx: PageContext; listing: Listing; listingType?: ListingType | null }>
  ListingDetail: React.ComponentType<ListingDetailProps>
  ContactButtons: React.ComponentType<{ ctx: PageContext; placement?: ContactPlacement; compact?: boolean }>
  /** The people at this branch (the "team" block). The first one is the lead. */
  Team: React.ComponentType<{ ctx: PageContext; members: TeamMember[]; heading?: string | null; intro?: string | null }>
  /** Address, opening hours and directions (the "visit" block). */
  Visit: React.ComponentType<{ ctx: PageContext; heading?: string | null; note?: string | null }>
}

/**
 * A front-end theme. `className` switches design tokens (CSS variables); `components` can
 * replace whole layouts, which is how vertical packs look completely different.
 */
export interface ThemeDefinition {
  id: string
  className: string
  /** Extra stylesheet hrefs (e.g. Google Fonts) loaded in <head>. */
  stylesheets?: string[]
  components?: Partial<ThemeComponents>
}
