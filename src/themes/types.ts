import type React from 'react'
import type { Listing, ListingType, Site } from '@/payload-types'

export interface ThemeComponents {
  Header: React.ComponentType<{ site: Site }>
  Footer: React.ComponentType<{ site: Site }>
  ListingCard: React.ComponentType<{ listing: Listing; listingType?: ListingType | null }>
}

/**
 * A front-end theme. Most themes only change design tokens (`className` → CSS variables in
 * `themes.css`); a theme can also replace any of the shared components.
 */
export interface ThemeDefinition {
  id: string
  className: string
  components?: Partial<ThemeComponents>
}
