import fs from 'fs/promises'
import path from 'path'
import type { Payload } from 'payload'
import { packArchive } from './archive'
import { exportSite } from './export'

/**
 * Scheduled backups: a full export (including inquiries) written to BACKUP_DIR and, when
 * configured, uploaded to any S3-compatible storage (AWS S3, Cloudflare R2, Backblaze B2, Wasabi).
 *
 * Env:
 *   BACKUP_ENABLED=true            turn on the daily schedule
 *   BACKUP_INTERVAL_HOURS=24
 *   BACKUP_DIR=./data/backups      local copies (keep it on a persistent volume)
 *   BACKUP_KEEP=14                 local copies to keep
 *   BACKUP_PASSPHRASE=…            required: backups contain visitors' personal data
 *   BACKUP_S3_BUCKET, BACKUP_S3_REGION, BACKUP_S3_ENDPOINT, BACKUP_S3_ACCESS_KEY_ID,
 *   BACKUP_S3_SECRET_ACCESS_KEY, BACKUP_S3_PREFIX   optional off-site copy
 *   BACKUP_HEARTBEAT_URL           optional: pinged after each scheduled backup (Healthchecks.io style:
 *                                  the URL on success, URL + "/fail" on failure), so a silent stop alerts you
 */

const env = (k: string) => process.env[k]?.trim() || undefined

export const backupDir = () => path.resolve(process.cwd(), env('BACKUP_DIR') ?? 'data/backups')

export const runBackup = async (payload: Payload): Promise<{ file: string; uploaded: boolean }> => {
  const passphrase = env('BACKUP_PASSPHRASE')
  if (!passphrase) throw new Error('BACKUP_PASSPHRASE is required: backups contain inquiries (personal data)')

  const { bundle, media } = await exportSite(payload, { includePrivate: true })
  const buf = await packArchive(bundle, media, passphrase)
  const dir = backupDir()
  await fs.mkdir(dir, { recursive: true })
  const name = `backup-${new Date().toISOString().replace(/[:.]/g, '-')}.ostoa.enc`
  const file = path.join(dir, name)
  await fs.writeFile(file, buf)

  // Keep the newest N local copies.
  const keep = Math.max(1, Number(env('BACKUP_KEEP') ?? 14) || 14)
  const old = (await fs.readdir(dir)).filter((f) => f.startsWith('backup-')).sort().reverse().slice(keep)
  await Promise.all(old.map((f) => fs.rm(path.join(dir, f), { force: true })))

  let uploaded = false
  const bucket = env('BACKUP_S3_BUCKET')
  if (bucket) {
    const { S3Client, PutObjectCommand } = await import('@aws-sdk/client-s3')
    const s3 = new S3Client({
      region: env('BACKUP_S3_REGION') ?? 'auto',
      endpoint: env('BACKUP_S3_ENDPOINT'),
      forcePathStyle: Boolean(env('BACKUP_S3_ENDPOINT')),
      credentials:
        env('BACKUP_S3_ACCESS_KEY_ID') && env('BACKUP_S3_SECRET_ACCESS_KEY')
          ? { accessKeyId: env('BACKUP_S3_ACCESS_KEY_ID')!, secretAccessKey: env('BACKUP_S3_SECRET_ACCESS_KEY')! }
          : undefined,
    })
    const prefix = (env('BACKUP_S3_PREFIX') ?? 'odysseystoa/').replace(/^\/+/, '')
    await s3.send(new PutObjectCommand({ Bucket: bucket, Key: `${prefix}${name}`, Body: buf, ContentType: 'application/octet-stream' }))
    uploaded = true
  }
  return { file, uploaded }
}

let timer: NodeJS.Timeout | undefined

/** The heartbeat URL to call after a backup, or undefined when none is configured. */
export const heartbeatUrl = (ok: boolean, base = env('BACKUP_HEARTBEAT_URL')): string | undefined =>
  base ? (ok ? base : `${base.replace(/\/+$/, '')}/fail`) : undefined

const heartbeat = async (payload: Payload, ok: boolean) => {
  const url = heartbeatUrl(ok)
  if (!url) return
  try {
    await fetch(url, { method: 'POST', signal: AbortSignal.timeout(10_000) })
  } catch (err) {
    payload.logger.warn({ err, msg: '[odysseystoa] backup heartbeat could not be sent' })
  }
}

/** Start the in-process schedule (first run one minute after start). */
export const scheduleBackups = (payload: Payload) => {
  if (timer || env('BACKUP_ENABLED') !== 'true') return
  const hours = Math.max(1, Number(env('BACKUP_INTERVAL_HOURS') ?? 24) || 24)
  const tick = async () => {
    try {
      const r = await runBackup(payload)
      payload.logger.info(`[odysseystoa] backup written to ${r.file}${r.uploaded ? ' and uploaded' : ''}`)
      await heartbeat(payload, true)
    } catch (err) {
      payload.logger.error({ err, msg: '[odysseystoa] backup failed' })
      await heartbeat(payload, false)
    }
  }
  setTimeout(tick, 60_000).unref()
  timer = setInterval(tick, hours * 3_600_000)
  timer.unref()
}
