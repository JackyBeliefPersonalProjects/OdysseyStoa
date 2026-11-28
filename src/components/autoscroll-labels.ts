import type { Translate } from '@/i18n/messages'
import type { AutoScrollLabels } from './AutoScroll'

export const autoScrollLabels = (t: Translate): AutoScrollLabels => ({
  goTo: t('spotlight.goTo'),
  pause: t('spotlight.pause'),
  play: t('spotlight.play'),
})
