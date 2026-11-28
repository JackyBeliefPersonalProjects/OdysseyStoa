import { extensionThemes } from '@/extensions/frontend'
import { packThemes } from '@/packs/frontend'
import { ContactButtons } from './shared/ContactButtons'
import { Footer } from './shared/Footer'
import { Header } from './shared/Header'
import { Hero } from './shared/Hero'
import { HomeFallback } from './shared/HomeFallback'
import { ListingCard } from './shared/ListingCard'
import { ListingDetail } from './shared/ListingDetail'
import { Spotlight } from './shared/Spotlight'
import { Team } from './shared/Team'
import { Visit } from './shared/Visit'
import type { ThemeComponents, ThemeDefinition } from './types'

const builtin: Record<string, ThemeDefinition> = {
  classic: { id: 'classic', className: 'theme-classic' },
  midnight: { id: 'midnight', className: 'theme-midnight' },
}

const defaults: ThemeComponents = { Header, Footer, HomeFallback, Hero, Spotlight, ListingCard, ListingDetail, ContactButtons, Visit, Team }

/** Theme by id: pack and extension themes first, then built-ins; unknown ids fall back to classic. */
export const resolveTheme = (id?: string | null) => {
  const def = (id && (extensionThemes[id] ?? packThemes[id] ?? builtin[id])) || builtin.classic
  return { ...def, components: { ...defaults, ...def.components } as ThemeComponents }
}
