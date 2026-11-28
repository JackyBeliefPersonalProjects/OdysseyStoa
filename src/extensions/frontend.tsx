import type React from 'react'
import type { ThemeDefinition } from '@/themes/types'

/**
 * Front-end renderers for extension blocks, keyed by block slug.
 * Example (pairs with `./example.ts`):
 *
 *   testimonials: ({ block }) => <section>…</section>,
 */
export const extensionBlockRenderers: Record<
  string,
  React.ComponentType<{ block: Record<string, unknown> }>
> = {}

/** Front-end definitions for extension themes, keyed by theme id. */
export const extensionThemes: Record<string, ThemeDefinition> = {}
