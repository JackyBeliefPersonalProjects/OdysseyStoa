import type { Block, CollectionConfig, GlobalConfig, Plugin } from 'payload'
import { blocks as coreBlocks } from '@/blocks'
import { extensions } from '@/extensions'
import type { OdysseyExtension } from '@/extensions/types'
import { builtinListingFieldTypes } from '@/listing-fields/builtin'
import { createListingFieldRegistry, type ListingFieldRegistry } from '@/listing-fields/registry'
import { activePack, packs } from '@/packs'
import { builtinThemes, type ThemeManifest } from '@/themes/manifest'

export interface OdysseyRuntime {
  listingFieldTypes: ListingFieldRegistry
  blocks: Block[]
  collections: CollectionConfig[]
  globals: GlobalConfig[]
  themes: ThemeManifest[]
  plugins: Plugin[]
  /** Theme new sites start with (from the active vertical pack). */
  defaultTheme: string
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

/**
 * Merge core features with every vertical pack and the enabled extensions. Imported by both the
 * Payload config and the front end. All packs contribute schema so every site shares one set of
 * migrations; only defaults depend on the active pack.
 */
export const composeOdyssey = (userExts: OdysseyExtension[]): OdysseyRuntime => {
  const packExts: OdysseyExtension[] = packs.map((p) => ({ name: `pack:${p.id}`, ...p.extension, themes: p.themes }))
  const exts = [...packExts, ...userExts]
  uniqueBy(exts, (e) => e.name, 'extension')
  const themes = uniqueBy([...builtinThemes, ...exts.flatMap((e) => e.themes ?? [])], (t) => t.id, 'theme')
  return {
    listingFieldTypes: createListingFieldRegistry([
      ...builtinListingFieldTypes,
      ...exts.flatMap((e) => e.listingFieldTypes ?? []),
    ]),
    blocks: uniqueBy([...coreBlocks, ...exts.flatMap((e) => e.blocks ?? [])], (b) => b.slug, 'block'),
    collections: exts.flatMap((e) => e.collections ?? []),
    globals: exts.flatMap((e) => e.globals ?? []),
    themes,
    plugins: exts.flatMap((e) => e.plugins ?? []),
    defaultTheme: activePack.defaultTheme ?? activePack.themes?.[0]?.id ?? themes[0].id,
  }
}

export const odyssey = composeOdyssey(extensions)
