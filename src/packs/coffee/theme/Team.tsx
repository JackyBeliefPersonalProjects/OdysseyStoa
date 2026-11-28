import type { PageContext } from '@/i18n/server'
import type { TeamMember } from '@/payload-types'
import { Portrait } from '@/themes/shared/Team'

function Lead({ member }: { member: TeamMember }) {
  return (
    <article className="rst-team-lead">
      <div className="rst-team-frame">
        <Portrait member={member} className="rst-team-photo" />
        <span className="rst-team-sign" aria-hidden="true" />
      </div>
      <div className="rst-team-text">
        {member.role && <p className="rst-eyebrow rst-team-role">{member.role}</p>}
        <h3 className="rst-team-name">{member.name}</h3>
        {member.quote && (
          <blockquote className="rst-team-quote">
            <p>{member.quote}</p>
          </blockquote>
        )}
        {member.bio && <p className="rst-team-bio">{member.bio}</p>}
        {!!member.highlights?.length && (
          <ul className="rst-team-highlights">
            {member.highlights.map((h) => (
              <li key={h.id ?? h.text}>{h.text}</li>
            ))}
          </ul>
        )}
        <p className="rst-team-signature" aria-hidden="true">
          {member.name}
        </p>
      </div>
    </article>
  )
}

/**
 * Coffee "team" block, an editorial portrait of the person running the bar: a tall photo framed
 * in the branch's style (pinned print for Roastery, neon sign for Harbour, misty mountains for
 * Cedar) beside their role, name, own words and specialties. Anyone else at the branch follows
 * as smaller portraits.
 */
export function Team({ ctx, members, heading, intro }: { ctx: PageContext; members: TeamMember[]; heading?: string | null; intro?: string | null }) {
  if (!members.length) return null
  const [lead, ...rest] = members
  return (
    <section className="section rst-team">
      <div className="container">
        <h2>{heading || ctx.t('team.heading')}</h2>
        {intro && <p className="lead rst-team-intro">{intro}</p>}
        <Lead member={lead} />
        {rest.length > 0 && (
          <div className="rst-team-more">
            {rest.map((m) => (
              <article key={m.id} className="rst-team-card">
                <Portrait member={m} />
                <div>
                  <h3>{m.name}</h3>
                  {m.role && <p className="muted">{m.role}</p>}
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  )
}
