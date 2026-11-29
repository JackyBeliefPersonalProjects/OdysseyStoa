import type { PageContext } from '@/i18n/server'
import type { TeamMember } from '@/payload-types'
import { Portrait } from '@/themes/shared/Team'

/** The matchmakers: round portraits in a soft halo, their own words, and the languages they speak. */
export function Team({
  ctx,
  members,
  heading,
  intro,
}: {
  ctx: PageContext
  members: TeamMember[]
  heading?: string | null
  intro?: string | null
}) {
  if (!members.length) return null
  return (
    <section className="section mm-team">
      <div className="container">
        <h2>{heading || ctx.t('team.heading')}</h2>
        {intro && <p className="lead">{intro}</p>}
        <div className="mm-team-grid">
          {members.map((m) => (
            <article key={m.id} className="mm-team-card">
              <Portrait member={m} className="mm-team-photo" />
              <h3>{m.name}</h3>
              {m.role && <p className="mm-eyebrow">{m.role}</p>}
              {m.quote && (
                <blockquote>
                  <p>{m.quote}</p>
                </blockquote>
              )}
              {m.bio && <p className="mm-team-bio">{m.bio}</p>}
              {!!m.highlights?.length && (
                <ul className="mm-chips">
                  {m.highlights.map((h) => (
                    <li key={h.id ?? h.text}>{h.text}</li>
                  ))}
                </ul>
              )}
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
