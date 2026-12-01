import { describe, expect, it, vi } from 'vitest'
import { heartbeatUrl } from '@/portability/backup'
import { isOpsRequest } from '@/lib/ops'
import { clientIp, createRateLimiter } from '@/lib/rate-limit'
import { DEV_SECRET, payloadSecret } from '@/lib/secret'
import { turnstileSiteKey, verifyTurnstile } from '@/lib/turnstile'

const env = (vars: Record<string, string>) => vars as unknown as NodeJS.ProcessEnv
const STRONG = 'a'.repeat(64)

describe('payloadSecret', () => {
  it('falls back to a dev secret outside production', () => {
    expect(payloadSecret(env({ NODE_ENV: 'development' }))).toBe(DEV_SECRET)
  })
  it('refuses a missing, default or short secret in production', () => {
    for (const PAYLOAD_SECRET of ['', 'change-me', DEV_SECRET, 'short-secret']) {
      expect(() => payloadSecret(env({ NODE_ENV: 'production', PAYLOAD_SECRET }))).toThrow(/PAYLOAD_SECRET/)
    }
  })
  it('accepts a strong secret in production, and anything during the build', () => {
    expect(payloadSecret(env({ NODE_ENV: 'production', PAYLOAD_SECRET: STRONG }))).toBe(STRONG)
    expect(payloadSecret(env({ NODE_ENV: 'production', NEXT_PHASE: 'phase-production-build', PAYLOAD_SECRET: 'x' }))).toBe('x')
  })
})

describe('isOpsRequest', () => {
  const ops = env({ OPS_TOKEN: STRONG })
  const req = (h: Record<string, string>) => new Headers(h)

  it('accepts the token from inside the container', () => {
    expect(isOpsRequest(req({ authorization: `Bearer ${STRONG}`, 'x-forwarded-for': '127.0.0.1' }), ops)).toBe(true)
    expect(isOpsRequest(req({ authorization: `Bearer ${STRONG}`, 'x-forwarded-for': '::1' }), ops)).toBe(true)
  })
  it('refuses requests that came through the proxy, even with the token', () => {
    expect(isOpsRequest(req({ authorization: `Bearer ${STRONG}`, 'x-forwarded-for': '203.0.113.5' }), ops)).toBe(false)
    expect(isOpsRequest(req({ authorization: `Bearer ${STRONG}`, 'x-forwarded-for': '127.0.0.1, 172.18.0.2' }), ops)).toBe(false)
    expect(isOpsRequest(req({ authorization: `Bearer ${STRONG}`, 'cf-connecting-ip': '127.0.0.1' }), ops)).toBe(false)
  })
  it('refuses a wrong token, and is off without a long OPS_TOKEN', () => {
    expect(isOpsRequest(req({ authorization: 'Bearer nope', 'x-forwarded-for': '127.0.0.1' }), ops)).toBe(false)
    expect(isOpsRequest(req({ authorization: 'Bearer short' }), env({ OPS_TOKEN: 'short' }))).toBe(false)
    expect(isOpsRequest(req({ authorization: 'Bearer ' }), env({}))).toBe(false)
  })
})

describe('rate limiter', () => {
  it('allows the limit per window, per key', () => {
    const allow = createRateLimiter({ limit: 2, windowMs: 1000 })
    expect([allow('a', 0), allow('a', 1), allow('a', 2), allow('b', 2)]).toEqual([true, true, false, true])
    expect(allow('a', 1000)).toBe(true)
  })
  it('reads the visitor IP from Cloudflare, then the proxy', () => {
    expect(clientIp(new Headers({ 'cf-connecting-ip': '198.51.100.7', 'x-forwarded-for': '1.1.1.1' }))).toBe('198.51.100.7')
    expect(clientIp(new Headers({ 'x-forwarded-for': '203.0.113.5, 10.0.0.1' }))).toBe('203.0.113.5')
    expect(clientIp(new Headers())).toBe('unknown')
  })
})

describe('turnstile', () => {
  it('is off without both keys', () => {
    expect(turnstileSiteKey(env({ TURNSTILE_SITE_KEY: 'site' }))).toBeUndefined()
    expect(turnstileSiteKey(env({ TURNSTILE_SITE_KEY: 'site', TURNSTILE_SECRET_KEY: 'secret' }))).toBe('site')
  })
  it('passes everything when not configured', async () => {
    expect(await verifyTurnstile('', undefined, { env: env({}) })).toBe(true)
  })
  it('checks the token with Cloudflare and fails closed', async () => {
    const configured = env({ TURNSTILE_SECRET_KEY: 'secret' })
    const ok = vi.fn(async () => Response.json({ success: true })) as unknown as typeof fetch
    const bad = vi.fn(async () => Response.json({ success: false })) as unknown as typeof fetch
    const down = vi.fn(async () => {
      throw new Error('offline')
    }) as unknown as typeof fetch
    expect(await verifyTurnstile('tok', '203.0.113.5', { env: configured, fetchImpl: ok })).toBe(true)
    expect(await verifyTurnstile('tok', undefined, { env: configured, fetchImpl: bad })).toBe(false)
    expect(await verifyTurnstile('tok', undefined, { env: configured, fetchImpl: down })).toBe(false)
    expect(await verifyTurnstile('', undefined, { env: configured, fetchImpl: ok })).toBe(false)
  })
})

describe('backup heartbeat', () => {
  it('pings the URL on success and URL/fail on failure', () => {
    expect(heartbeatUrl(true, 'https://hc-ping.com/abc')).toBe('https://hc-ping.com/abc')
    expect(heartbeatUrl(false, 'https://hc-ping.com/abc/')).toBe('https://hc-ping.com/abc/fail')
    expect(heartbeatUrl(true, undefined)).toBeUndefined()
  })
})
