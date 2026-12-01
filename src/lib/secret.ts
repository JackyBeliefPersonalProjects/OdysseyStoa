/** Used only outside production so `pnpm dev` works without a .env. */
export const DEV_SECRET = 'dev-only-insecure-secret'

const KNOWN_WEAK = new Set(['change-me', DEV_SECRET, 'build-time-placeholder-not-used-at-runtime'])

/**
 * The secret that signs login tokens. In production a missing or weak value stops the server:
 * with a guessable secret anyone could forge an admin login.
 * The build itself (`next build`) runs with NODE_ENV=production and a placeholder, so it is exempt.
 */
export const payloadSecret = (env: NodeJS.ProcessEnv = process.env): string => {
  const secret = env.PAYLOAD_SECRET?.trim() ?? ''
  const production = env.NODE_ENV === 'production' && env.NEXT_PHASE !== 'phase-production-build'
  if (!production) return secret || DEV_SECRET
  if (secret.length < 32 || KNOWN_WEAK.has(secret)) {
    throw new Error(
      'PAYLOAD_SECRET must be a random value of at least 32 characters in production. Generate one with: openssl rand -hex 32',
    )
  }
  return secret
}
