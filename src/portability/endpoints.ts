import type { Endpoint, PayloadRequest } from 'payload'
import { hasRole } from '@/access'
import { activePack, packMediaDir } from '@/packs'
import { openArchive, packArchive } from './archive'
import { exportSite } from './export'
import { importBundle, packMismatch } from './import'
import { runBackup } from './backup'
import { isOpsRequest } from '@/lib/ops'

const forbidden = () => Response.json({ error: 'Admins only' }, { status: 403 })
// A logged-in admin, or the server's own scripts (deploy.sh / restore.sh) from inside the container.
const isAdmin = (req: PayloadRequest) =>
  hasRole(req.user as { roles?: ('admin' | 'editor')[] } | null, 'admin') || isOpsRequest(req.headers)

/**
 * Admin-only endpoints so export/import work from the browser on any host, including the Docker
 * image where the CLI is not available:
 *   GET  /api/odyssey/export?private=1&passphrase=…   download a .ostoa archive
 *   POST /api/odyssey/export  (JSON: private?, passphrase?)   the same, for the admin page
 *   POST /api/odyssey/import  (form: file, passphrase?, replace?, private?, backupFirst?)
 *   POST /api/odyssey/seed    (form: replace?)        load the active pack's starter content
 *   POST /api/odyssey/backup                          take an encrypted backup now (deploy.sh runs it first)
 */
const exportResponse = async (req: PayloadRequest, includePrivate: boolean, passphrase?: string) => {
  if (includePrivate && !passphrase) {
    return Response.json({ error: 'A passphrase is required when exporting inquiries' }, { status: 400 })
  }
  const { bundle, media } = await exportSite(req.payload, { includePrivate })
  const buf = await packArchive(bundle, media, passphrase)
  const stamp = new Date().toISOString().slice(0, 10)
  const name = `site-${stamp}.ostoa${passphrase ? '.enc' : ''}`
  return new Response(new Uint8Array(buf), {
    headers: {
      'Content-Type': 'application/octet-stream',
      'Content-Disposition': `attachment; filename="${name}"`,
      'Cache-Control': 'no-store',
    },
  })
}

/** Whether automatic encrypted backups can be taken on this server (a passphrase is set). */
export const backupConfigured = () => Boolean(process.env.BACKUP_PASSPHRASE?.trim())

export const portabilityEndpoints: Endpoint[] = [
  {
    path: '/odyssey/export',
    method: 'get',
    handler: async (req) => {
      if (!isAdmin(req)) return forbidden()
      const url = new URL(req.url ?? '', 'http://x')
      return exportResponse(req, url.searchParams.get('private') === '1', url.searchParams.get('passphrase') || undefined)
    },
  },
  {
    // Same as GET, with the passphrase in the body instead of the address (used by the admin page,
    // so the passphrase does not end up in browser history or server logs).
    path: '/odyssey/export',
    method: 'post',
    handler: async (req) => {
      if (!isAdmin(req)) return forbidden()
      const body = ((await req.json?.().catch(() => null)) ?? {}) as { private?: boolean; passphrase?: string }
      return exportResponse(req, body.private === true, typeof body.passphrase === 'string' && body.passphrase ? body.passphrase : undefined)
    },
  },
  {
    path: '/odyssey/import',
    method: 'post',
    handler: async (req) => {
      if (!isAdmin(req)) return forbidden()
      const form = await req.formData!()
      const file = form.get('file')
      if (!file || typeof file === 'string') return Response.json({ error: 'Choose a .ostoa file' }, { status: 400 })
      try {
        const archive = await openArchive(Buffer.from(await file.arrayBuffer()), String(form.get('passphrase') || '') || undefined)
        try {
          // Checked here too, so no safety backup is taken for an import that will be refused.
          const wrongPack = packMismatch(archive.bundle)
          if (wrongPack) return Response.json({ error: wrongPack }, { status: 400 })
          // Replacing a site's content cannot be undone: keep an encrypted copy of what is there
          // first, when the server can take backups (the archive was opened fine, so this is real).
          const replacing = form.get('replace') === 'on' || form.get('replace') === '1'
          let safetyBackup: string | null = null
          if (replacing && form.get('backupFirst') === '1' && backupConfigured()) {
            safetyBackup = (await runBackup(req.payload)).file.split('/').pop() ?? null
            req.payload.logger.info(`[odysseystoa import] safety backup ${safetyBackup}`)
          }
          const report = await importBundle(req.payload, archive.bundle, {
            mediaDir: archive.mediaDir,
            replace: form.get('replace') === 'on' || form.get('replace') === '1',
            includePrivate: form.get('private') === 'on' || form.get('private') === '1',
            log: (m) => req.payload.logger.info(`[odysseystoa import] ${m}`),
          })
          return Response.json({ ...report, safetyBackup })
        } finally {
          await archive.cleanup()
        }
      } catch (err) {
        return Response.json({ error: (err as Error).message }, { status: 400 })
      }
    },
  },
  {
    path: '/odyssey/backup',
    method: 'post',
    handler: async (req) => {
      if (!isAdmin(req)) return forbidden()
      try {
        const { file, uploaded } = await runBackup(req.payload)
        req.payload.logger.info(`[odysseystoa] backup written to ${file}${uploaded ? ' and uploaded' : ''}`)
        return Response.json({ file: file.split('/').pop(), uploaded })
      } catch (err) {
        req.payload.logger.error({ err, msg: '[odysseystoa] backup failed' })
        return Response.json({ error: (err as Error).message }, { status: 500 })
      }
    },
  },
  {
    path: '/odyssey/seed',
    method: 'post',
    handler: async (req) => {
      if (!isAdmin(req)) return forbidden()
      if (!activePack.seed) return Response.json({ error: `Pack "${activePack.id}" has no starter content` }, { status: 400 })
      const form = await req.formData!().catch(() => null)
      try {
        const report = await importBundle(req.payload, activePack.seed, { replace: form?.get('replace') === '1', mediaDir: packMediaDir(activePack) })
        return Response.json(report)
      } catch (err) {
        return Response.json({ error: (err as Error).message }, { status: 400 })
      }
    },
  },
]
