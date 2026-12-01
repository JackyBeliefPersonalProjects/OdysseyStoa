import type { Endpoint, PayloadRequest } from 'payload'
import { hasRole } from '@/access'
import { activePack, packMediaDir } from '@/packs'
import { openArchive, packArchive } from './archive'
import { exportSite } from './export'
import { importBundle } from './import'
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
 *   POST /api/odyssey/import  (form: file, passphrase?, replace?, private?)
 *   POST /api/odyssey/seed    (form: replace?)        load the active pack's starter content
 *   POST /api/odyssey/backup                          take an encrypted backup now (deploy.sh runs it first)
 */
export const portabilityEndpoints: Endpoint[] = [
  {
    path: '/odyssey/export',
    method: 'get',
    handler: async (req) => {
      if (!isAdmin(req)) return forbidden()
      const url = new URL(req.url ?? '', 'http://x')
      const includePrivate = url.searchParams.get('private') === '1'
      const passphrase = url.searchParams.get('passphrase') || undefined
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
          const report = await importBundle(req.payload, archive.bundle, {
            mediaDir: archive.mediaDir,
            replace: form.get('replace') === 'on' || form.get('replace') === '1',
            includePrivate: form.get('private') === 'on' || form.get('private') === '1',
            log: (m) => req.payload.logger.info(`[odysseystoa import] ${m}`),
          })
          return Response.json(report)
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
