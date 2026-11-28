import type { PageContext } from '@/i18n/server'
import { BRANCH_PARAM, LOCATIONS_PATH } from '@/lib/branches-shared'

/** Link that switches to a branch while staying on the same page (or its location page). */
export const branchHref = (ctx: PageContext, slug: string) => {
  if (ctx.path.startsWith(`${LOCATIONS_PATH}/`)) return ctx.href(`${LOCATIONS_PATH}/${slug}`)
  const [path, query = ''] = ctx.path.split('?')
  const params = new URLSearchParams(query)
  params.set(BRANCH_PARAM, slug)
  return ctx.href(`${path}?${params.toString()}`)
}

/** Header dropdown to pick a location. Plain links, so it works without JavaScript. */
export function BranchSwitcher({ ctx }: { ctx: PageContext }) {
  if (ctx.branches.length < 2 || !ctx.branch) return null
  return (
    <details className="lang-switch branch-switch">
      <summary aria-label={ctx.t('branch.switch')}>
        <span aria-hidden>📍 </span>
        {ctx.branch.title}
      </summary>
      <ul>
        {ctx.branches.map((b) => (
          <li key={b.id}>
            <a href={branchHref(ctx, b.slug!)} aria-current={b.id === ctx.branch?.id ? 'true' : undefined} rel="nofollow">
              {b.title}
            </a>
          </li>
        ))}
        <li className="branch-switch-all">
          <a href={ctx.href(LOCATIONS_PATH)}>{ctx.t('branch.all')}</a>
        </li>
      </ul>
    </details>
  )
}
