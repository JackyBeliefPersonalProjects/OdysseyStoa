import { extensionThemes } from '@/extensions/frontend'
import { Footer } from './shared/Footer'
import { Header } from './shared/Header'
import { ListingCard } from './shared/ListingCard'
import type { ThemeComponents, ThemeDefinition } from './types'

const builtin: Record<string, ThemeDefinition> = {
  classic: { id: 'classic', className: 'theme-classic' },
  midnight: { id: 'midnight', className: 'theme-midnight' },
}

const defaults: ThemeComponents = { Header, Footer, ListingCard }

export const resolveTheme = (id?: string | null) => {
  const def = (id && (extensionThemes[id] ?? builtin[id])) || builtin.classic
  return { ...def, components: { ...defaults, ...def.components } as ThemeComponents }
}
