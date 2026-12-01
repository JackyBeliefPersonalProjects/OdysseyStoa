import { createHash, timingSafeEqual } from 'crypto'
import type { Endpoint } from 'payload'

const LOOPBACK = new Set(['127.0.0.1', '::1', '::ffff:127.0.0.1'])

const digest = (s: string) => createHash('sha256').update(s).digest()

/**
 * Requests made by the server's own scripts (deploy.sh, restore.sh) from inside the container.
 * They carry `Authorization: Bearer $OPS_TOKEN` and must come from the container itself: Next.js
 * fills `x-forwarded-for` with the socket address when it is missing, so a request through Caddy
 * or Cloudflare always shows a non-loopback address there and is refused even with the token.
 */
export const isOpsRequest = (headers: Headers, env: NodeJS.ProcessEnv = process.env): boolean => {
  const token = env.OPS_TOKEN?.trim() ?? ''
  if (token.length < 32) return false
  if (headers.get('cf-connecting-ip')) return false
  const forwarded = (headers.get('x-forwarded-for') ?? '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean)
  if (forwarded.some((ip) => !LOOPBACK.has(ip))) return false
  const auth = headers.get('authorization') ?? ''
  if (!auth.startsWith('Bearer ')) return false
  return timingSafeEqual(digest(auth.slice(7).trim()), digest(token))
}

/**
 * GET /api/health: 200 when the app can reach its database, 503 otherwise.
 * Used by Docker's healthcheck, deploy.sh and the uptime monitor. Reveals nothing else.
 */
export const healthEndpoint: Endpoint = {
  path: '/health',
  method: 'get',
  handler: async (req) => {
    const headers = { 'Cache-Control': 'no-store' }
    try {
      await req.payload.count({ collection: 'users', overrideAccess: true })
      return Response.json({ status: 'ok' }, { headers })
    } catch (err) {
      req.payload.logger.error({ err, msg: '[odysseystoa] health check failed' })
      return Response.json({ status: 'error' }, { status: 503, headers })
    }
  },
}
