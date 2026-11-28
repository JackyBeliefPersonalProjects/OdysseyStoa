import type { ThemeDefinition } from '@/themes/types'
import { Footer } from './theme/Footer'
import { Header } from './theme/Header'
import { Hero } from './theme/Hero'
import { ListingCard } from './theme/ListingCard'
import { Spotlight } from './theme/Spotlight'
import './theme/roastery.css'

/** "Roastery": warm and hand-made. Cream paper, espresso brown, a serif with character, big photos. */
export const roasteryTheme: ThemeDefinition = {
  id: 'roastery',
  className: 'theme-roastery',
  stylesheets: [
    'https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,400;9..144,600;9..144,700&family=DM+Sans:opsz,wght@9..40,400;9..40,500;9..40,700&display=swap',
  ],
  components: { Header, Footer, Hero, Spotlight, ListingCard },
}
