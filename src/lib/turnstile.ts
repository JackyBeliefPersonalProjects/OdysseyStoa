/**
 * Cloudflare Turnstile: a free, mostly invisible "are you human" check on the inquiry form.
 * Off unless TURNSTILE_SITE_KEY and TURNSTILE_SECRET_KEY are set (create them in the Cloudflare dashboard).
 */

const VERIFY_URL = 'https://challenges.cloudflare.com/turnstile/v0/siteverify'

/** The public site key for the form, read on the server so one image works for every site. */
export const turnstileSiteKey = (env: NodeJS.ProcessEnv = process.env): string | undefined =>
  env.TURNSTILE_SECRET_KEY?.trim() ? env.TURNSTILE_SITE_KEY?.trim() || undefined : undefined

/** True when the token is valid, or when Turnstile is not configured. Fails closed on errors. */
export const verifyTurnstile = async (
  token: string,
  ip: string | undefined,
  { env = process.env, fetchImpl = fetch }: { env?: NodeJS.ProcessEnv; fetchImpl?: typeof fetch } = {},
): Promise<boolean> => {
  const secret = env.TURNSTILE_SECRET_KEY?.trim()
  if (!secret) return true
  if (!token) return false
  const body = new URLSearchParams({ secret, response: token })
  if (ip && ip !== 'unknown') body.set('remoteip', ip)
  try {
    const res = await fetchImpl(VERIFY_URL, { method: 'POST', body, signal: AbortSignal.timeout(5000) })
    const data = (await res.json()) as { success?: boolean }
    return data.success === true
  } catch {
    return false
  }
}
