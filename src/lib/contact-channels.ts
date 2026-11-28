/**
 * Contact channels shown as one-tap buttons (WhatsApp, Telegram, WeChat, phone…).
 * Plain links only: no business APIs or accounts are involved.
 */
export const CONTACT_CHANNEL_TYPES = [
  'whatsapp',
  'telegram',
  'wechat',
  'line',
  'kakaotalk',
  'phone',
  'sms',
  'email',
  'instagram',
  'facebook',
  'tiktok',
  'xiaohongshu',
  'youtube',
  'x',
  'maps',
  'website',
] as const
export type ContactChannelType = (typeof CONTACT_CHANNEL_TYPES)[number]

export const CONTACT_PLACEMENTS = ['header', 'footer', 'listing'] as const
export type ContactPlacement = (typeof CONTACT_PLACEMENTS)[number]

export interface ContactChannel {
  type: ContactChannelType
  value: string
  label?: string | null
}

const digits = (v: string) => v.replace(/[^\d]/g, '')
const handle = (v: string) => v.trim().replace(/^@/, '')
const isUrl = (v: string) => /^https?:\/\//i.test(v.trim())

/**
 * The link a channel opens, or null when it has none (WeChat: shown as ID + QR code instead).
 * `value` may be a full URL for social profiles; otherwise it is a number, username or address.
 */
export const contactHref = ({ type, value }: Pick<ContactChannel, 'type' | 'value'>): string | null => {
  const v = value.trim()
  if (!v) return null
  switch (type) {
    case 'whatsapp':
      return isUrl(v) ? v : `https://wa.me/${digits(v)}`
    case 'telegram':
      return isUrl(v) ? v : `https://t.me/${handle(v)}`
    case 'line':
      return isUrl(v) ? v : `https://line.me/ti/p/~${handle(v)}`
    case 'phone':
      return `tel:${v.replace(/[^\d+]/g, '')}`
    case 'sms':
      return `sms:${v.replace(/[^\d+]/g, '')}`
    case 'email':
      return `mailto:${v}`
    case 'instagram':
      return isUrl(v) ? v : `https://instagram.com/${handle(v)}`
    case 'tiktok':
      return isUrl(v) ? v : `https://www.tiktok.com/@${handle(v)}`
    case 'x':
      return isUrl(v) ? v : `https://x.com/${handle(v)}`
    case 'maps':
      return isUrl(v) ? v : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(v)}`
    case 'wechat':
    case 'kakaotalk':
      return isUrl(v) ? v : null
    default:
      return isUrl(v) ? v : null
  }
}

/** Channels whose link leaves the site (open in a new tab). */
export const opensExternally = (type: ContactChannelType) => !['phone', 'sms', 'email'].includes(type)
