import type { PageContext } from '@/i18n/server'

const KEYS = [
  'match.promise.adults',
  'match.promise.free',
  'match.promise.consent',
  'match.promise.public',
] as const

/** The four things every visitor should know: adults only, free, consent, public first dates. */
export function Promises({ ctx, className }: { ctx: PageContext; className?: string }) {
  return (
    <ul className={`mm-promises${className ? ` ${className}` : ''}`}>
      {KEYS.map((k) => (
        <li key={k}>{ctx.t(k)}</li>
      ))}
    </ul>
  )
}
