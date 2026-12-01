import { definePack } from '../types'
import { adultsOnly } from './adults-only'
import { memberAdmin } from './member-admin'
import { matchmakingMessages } from './messages'
import { matchmakingSeed } from './seed'

/**
 * Matchmaking / dating service, one New York address, free and adults only. Members are listings
 * (age, height, weight, measurements, ethnicity, skin tone, languages, a video; consent is kept
 * for the admin only); the headline area
 * shows featured members and a free mixer. Visitors confirm they are 18+ before entering.
 *
 * Kept deliberately simple: no branches, no prices, no online booking. Introductions go through
 * the inquiry form or the contact buttons.
 */
export const matchmakingPack = definePack({
  id: 'matchmaking',
  label: { en: 'Matchmaking service', zh: '红娘 / 交友服务' },
  description: {
    en: 'Free matchmaking: member profiles shown with consent, 18+ entry screen, introductions by inquiry.',
    zh: '免费红娘服务：经本人同意公开的会员资料、18 岁确认入口、通过留言请红娘引介。',
  },
  extension: { plugins: [adultsOnly, memberAdmin] },
  themes: [
    {
      id: 'velvet',
      label: { en: 'Velvet (luxury night club, black and gold)', zh: '丝绒夜（奢华夜店，黑金）' },
    },
    {
      id: 'candlelight',
      label: {
        en: 'Candlelight (warm, intimate, rose and amber)',
        zh: '烛光（暖色暧昧，玫瑰与琥珀）',
      },
    },
  ],
  defaultTheme: 'velvet',
  listingLabels: { singular: { en: 'Member', zh: '会员资料' }, plural: { en: 'Members', zh: '会员资料' } },
  suggestedLocales: ['zh-Hant', 'es'],
  messages: matchmakingMessages,
  seed: matchmakingSeed,
  seedMediaDir: 'public/packs/matchmaking',
  schemaOrg: { business: 'LocalBusiness', listing: { members: 'Person' } },
})
