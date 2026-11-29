import type { ThemeComponents, ThemeDefinition } from '@/themes/types'
import { Footer } from './theme/Footer'
import { Header } from './theme/Header'
import { Hero } from './theme/Hero'
import { ListingCard } from './theme/ListingCard'
import { ListingDetail } from './theme/ListingDetail'
import { Spotlight } from './theme/Spotlight'
import { Team } from './theme/Team'
import './theme/match.css'
import './theme/velvet.css'
import './theme/candlelight.css'

/** Both matchmaking themes share the layout (and the 18+ entry screen); each brings its own mood. */
const components: Partial<ThemeComponents> = {
  Header,
  Footer,
  Hero,
  Spotlight,
  ListingCard,
  ListingDetail,
  Team,
}
const fonts = (families: string) => `https://fonts.googleapis.com/css2?${families}&display=swap`

/** "Velvet": a luxury night club. Black velvet, gold leaf, champagne light, Art Deco lines. */
export const velvetTheme: ThemeDefinition = {
  id: 'velvet',
  className: 'pack-match theme-velvet',
  stylesheets: [
    fonts(
      'family=Cormorant+Garamond:ital,wght@0,500;0,600;1,500&family=Jost:wght@400;500;600&family=Noto+Serif+TC:wght@500;700',
    ),
  ],
  components,
}

/** "Candlelight": warm and intimate. Rose, amber and blush, soft glow, flowing italic type. */
export const candlelightTheme: ThemeDefinition = {
  id: 'candlelight',
  className: 'pack-match theme-candlelight',
  stylesheets: [
    fonts(
      'family=Playfair+Display:ital,wght@0,500;0,600;1,500;1,600&family=Manrope:wght@400;500;600;700&family=Noto+Serif+TC:wght@500;700',
    ),
  ],
  components,
}
