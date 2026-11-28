import type { Translate } from '@/i18n/messages'
import type { CountdownLabels } from './Countdown'
import type { OpenNowLabels } from './OpenNow'

/** Labels for the client-side time widgets, built on the server from the page's translator. */
export const openNowLabels = (t: Translate): OpenNowLabels => ({
  openNow: t('visit.openNow'),
  closedNow: t('visit.closedNow'),
  closesAt: t('visit.closesAt'),
  opensAt: t('visit.opensAt'),
  today: t('visit.today'),
})

export const countdownLabels = (t: Translate): CountdownLabels => ({
  endsIn: t('spotlight.endsIn'),
  ended: t('spotlight.ended'),
  d: t('time.d'),
  h: t('time.h'),
  m: t('time.m'),
})
