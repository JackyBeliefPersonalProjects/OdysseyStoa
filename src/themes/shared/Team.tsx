import type { PageContext } from '@/i18n/server'
import type { TeamMember } from '@/payload-types'
import { asMedia } from '@/lib/payload'

const FOCUS = { top: '50% 15%', center: '50% 50%', bottom: '50% 85%' } as const

/** A team member's photo, cropped by CSS to the frame, or their initial when there is none. */
export function Portrait({ member, className, eager }: { member: TeamMember; className?: string; eager?: boolean }) {
  const photo = asMedia(member.photo)
  const position = FOCUS[(member.photoFocus as keyof typeof FOCUS) ?? 'center'] ?? FOCUS.center
  return (
    <div className={`team-portrait${photo?.url ? '' : ' is-empty'}${className ? ` ${className}` : ''}`}>
      {photo?.url ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={photo.url} alt={photo.alt || member.name} style={{ objectPosition: position }} loading={eager ? 'eager' : 'lazy'} />
      ) : (
        <span className="team-initial" aria-hidden="true">
          {Array.from(member.name.trim())[0]?.toUpperCase()}
        </span>
      )}
    </div>
  )
}

/** Default "team" block: a simple grid of people with photo, name, role and a short bio. */
export function Team({ ctx, members, heading, intro }: { ctx: PageContext; members: TeamMember[]; heading?: string | null; intro?: string | null }) {
  if (!members.length) return null
  return (
    <section className="section container team">
      <h2>{heading || ctx.t('team.heading')}</h2>
      {intro && <p className="lead">{intro}</p>}
      <div className="grid team-grid">
        {members.map((m) => (
          <article key={m.id} className="card team-card">
            <Portrait member={m} />
            <div className="card-body">
              <h3>{m.name}</h3>
              {m.role && <p className="muted">{m.role}</p>}
              {m.bio && <p>{m.bio}</p>}
            </div>
          </article>
        ))}
      </div>
    </section>
  )
}
