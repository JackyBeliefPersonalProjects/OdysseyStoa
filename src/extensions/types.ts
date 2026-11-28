import type { Block, CollectionConfig, GlobalConfig, Plugin } from 'payload'
import type { ListingFieldType } from '@/listing-fields/types'
import type { ThemeManifest } from '@/themes/manifest'

/**
 * An OdysseyStoa extension: the one place to add custom features without touching core files.
 *
 * Server-side parts (schema, hooks, plugins) go here. Front-end renderers for custom blocks and
 * themes are registered in `src/extensions/frontend.tsx`.
 */
export interface OdysseyExtension {
  /** Unique, kebab-case. */
  name: string
  /** New field types merchants can pick on a ListingType. */
  listingFieldTypes?: ListingFieldType[]
  /** Extra blocks available in the Page builder. */
  blocks?: Block[]
  /** Extra collections (e.g. Testimonials, Team members). */
  collections?: CollectionConfig[]
  /** Extra globals. */
  globals?: GlobalConfig[]
  /** Additional themes (metadata; components go in `frontend.tsx`). */
  themes?: ThemeManifest[]
  /** Any standard Payload plugin, applied after core plugins. */
  plugins?: Plugin[]
}

export const defineExtension = (ext: OdysseyExtension): OdysseyExtension => ext
