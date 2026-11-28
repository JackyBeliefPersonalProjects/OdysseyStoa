import type { Block, CollectionConfig, GlobalConfig, Plugin } from 'payload'
import { blocks as coreBlocks } from '@/blocks'
import { extensions } from '@/extensions'
import type { OdysseyExtension } from '@/extensions/types'
import { builtinListingFieldTypes } from '@/listing-fields/builtin'
import { createListingFieldRegistry, type ListingFieldRegistry } from '@/listing-fields/registry'
import { builtinThemes, type ThemeManifest } from '@/themes/manifest'

export interface OdysseyRuntime {
  listingFieldTypes: ListingFieldRegistry
  blocks: Block[]
  collections: CollectionConfig[]
  globals: GlobalConfig[]
  themes: ThemeManifest[]
  plugins: Plugin[]
}

const uniqueBy = <T>(items: T[], key: (item: T) => string, what: string): T[] => {
  const seen = new Set<string>()
  for (const item of items) {
    const k = key(item)
    if (seen.has(k)) throw new Error(`[odysseystoa] duplicate ${what} "${k}"`)
    seen.add(k)
  }
  return items
}

/** Merge core features with enabled extensions. Imported by both Payload config and front end. */
export const composeOdyssey = (exts: OdysseyExtension[]): OdysseyRuntime => {
  uniqueBy(exts, (e) => e.name, 'extension')
  return {
    listingFieldTypes: createListingFieldRegistry([
      ...builtinListingFieldTypes,
      ...exts.flatMap((e) => e.listingFieldTypes ?? []),
    ]),
    blocks: uniqueBy([...coreBlocks, ...exts.flatMap((e) => e.blocks ?? [])], (b) => b.slug, 'block'),
    collections: exts.flatMap((e) => e.collections ?? []),
    globals: exts.flatMap((e) => e.globals ?? []),
    themes: uniqueBy([...builtinThemes, ...exts.flatMap((e) => e.themes ?? [])], (t) => t.id, 'theme'),
    plugins: exts.flatMap((e) => e.plugins ?? []),
  }
}

export const odyssey = composeOdyssey(extensions)
