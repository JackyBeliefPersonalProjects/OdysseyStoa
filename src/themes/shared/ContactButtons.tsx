import { CopyButton } from '@/components/CopyButton'
import type { PageContext } from '@/i18n/server'
import { contactHref, opensExternally, type ContactChannelType, type ContactPlacement } from '@/lib/contact-channels'
import { mediaUrl } from '@/lib/payload'

/**
 * One-tap contact buttons from Site settings → Contact buttons. WeChat (and other apps without
 * web links) shows the ID with a copy button and the QR code.
 */
export function ContactButtons({ ctx, placement, compact }: { ctx: PageContext; placement?: ContactPlacement; compact?: boolean }) {
  const channels = (ctx.site.contactChannels ?? []).filter(
    (c) => !placement || !c.placements?.length || c.placements.includes(placement),
  )
  if (!channels.length) return null
  return (
    <ul className={`contact-buttons${compact ? ' compact' : ''}`}>
      {channels.map((c) => {
        const type = c.type as ContactChannelType
        const label = c.label || ctx.t(`contact.${type}`)
        const href = contactHref({ type, value: c.value })
        const qr = mediaUrl(c.qrCode, 'thumbnail')
        return (
          <li key={c.id ?? `${type}-${c.value}`} className={`contact-${type}`}>
            {href ? (
              <a
                className="contact-button"
                href={href}
                {...(opensExternally(type) ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
              >
                <span className="contact-label">{label}</span>
                {!compact && type !== 'website' && <span className="contact-value">{c.value}</span>}
              </a>
            ) : (
              <div className="contact-button static">
                <span className="contact-label">{label}</span>
                <span className="contact-value">{c.value}</span>
                <CopyButton text={c.value} label={ctx.t('contact.copy')} doneLabel={ctx.t('contact.copied')} />
              </div>
            )}
            {qr && !compact && (
              <figure className="contact-qr">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={qr} alt={`${label} QR`} width={160} height={160} loading="lazy" />
                {type === 'wechat' && <figcaption className="muted small">{ctx.t('contact.wechatScan', { id: c.value })}</figcaption>}
              </figure>
            )}
          </li>
        )
      })}
    </ul>
  )
}
