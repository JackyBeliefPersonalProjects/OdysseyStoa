type Bucket = { count: number; resetAt: number }

/**
 * A fixed-window counter kept in memory: `allow(key)` is true for the first `limit` calls per key in
 * each window. Good enough for one app container per site; it resets when the app restarts.
 */
export const createRateLimiter = ({ limit, windowMs }: { limit: number; windowMs: number }) => {
  const buckets = new Map<string, Bucket>()
  return (key: string, now = Date.now()): boolean => {
    if (buckets.size > 10_000) {
      for (const [k, b] of buckets) if (b.resetAt <= now) buckets.delete(k)
    }
    const bucket = buckets.get(key)
    if (!bucket || bucket.resetAt <= now) {
      buckets.set(key, { count: 1, resetAt: now + windowMs })
      return true
    }
    if (bucket.count >= limit) return false
    bucket.count++
    return true
  }
}

/**
 * The visitor's IP. Behind Cloudflare, `cf-connecting-ip` is set by Cloudflare itself; the server's
 * firewall only lets Cloudflare in, so it cannot be forged. Without Cloudflare, the first
 * `x-forwarded-for` entry (added by Caddy) is used.
 */
export const clientIp = (headers: Headers): string =>
  headers.get('cf-connecting-ip')?.trim() ||
  headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
  headers.get('x-real-ip')?.trim() ||
  'unknown'
