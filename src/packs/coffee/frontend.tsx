import type { ThemeComponents, ThemeDefinition } from '@/themes/types'
import { Footer } from './theme/Footer'
import { Header } from './theme/Header'
import { Hero } from './theme/Hero'
import { ListingCard } from './theme/ListingCard'
import { Spotlight } from './theme/Spotlight'
import { Team } from './theme/Team'
import './theme/coffee.css'
import './theme/roastery.css'
import './theme/harbour.css'
import './theme/cedar.css'

/** All coffee themes share the layout; each brings its own colours, type and decorations. */
const components: Partial<ThemeComponents> = { Header, Footer, Hero, Spotlight, ListingCard, Team }
const fonts = (families: string) => `https://fonts.googleapis.com/css2?${families}&display=swap`

/** "Roastery": warm and hand-made. Cream paper, espresso brown, a serif with character. */
export const roasteryTheme: ThemeDefinition = {
  id: 'roastery',
  className: 'pack-coffee theme-roastery',
  stylesheets: [fonts('family=Fraunces:opsz,wght@9..144,400;9..144,600;9..144,700&family=DM+Sans:opsz,wght@9..40,400;9..40,500;9..40,700')],
  components,
}

/** "Harbour": Hong Kong after dark. Neon on wet streets, city-pop and film grain. */
export const harbourTheme: ThemeDefinition = {
  id: 'harbour',
  className: 'pack-coffee theme-harbour',
  stylesheets: [fonts('family=Playfair+Display:ital,wght@0,600;1,700&family=Noto+Serif+TC:wght@900&family=DM+Sans:opsz,wght@9..40,400;9..40,500;9..40,700')],
  components,
}

/** "Cedar": Vancouver. Mist, forest, cedar wood and mountains. */
export const cedarTheme: ThemeDefinition = {
  id: 'cedar',
  className: 'pack-coffee theme-cedar',
  stylesheets: [fonts('family=Outfit:wght@500;600;700&family=Inter:wght@400;500;600')],
  components,
}
