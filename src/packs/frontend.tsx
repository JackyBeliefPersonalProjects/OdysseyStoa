import type { ThemeDefinition } from '@/themes/types'
import { cedarTheme, harbourTheme, roasteryTheme } from './coffee/frontend'
import { candlelightTheme, velvetTheme } from './matchmaking/frontend'

/**
 * Front-end theme definitions shipped by vertical packs, keyed by theme id. Each pack exports
 * its own from `src/packs/<pack>/frontend.tsx`; add them here.
 */
export const packThemes: Record<string, ThemeDefinition> = {
  [roasteryTheme.id]: roasteryTheme,
  [harbourTheme.id]: harbourTheme,
  [cedarTheme.id]: cedarTheme,
  [velvetTheme.id]: velvetTheme,
  [candlelightTheme.id]: candlelightTheme,
}
