import type { Payload } from 'payload'
import { activePack, packMediaDir } from '@/packs'
import { scheduleBackups } from '@/portability/backup'
import { importBundle, isEmptySite } from '@/portability/import'

/**
 * Runs once when Payload starts.
 *  - Fresh install: load the active pack's starter content (disable with SEED_ON_FIRST_START=false).
 *  - Give older spotlights and team members a drag-and-drop position.
 *  - Start the backup schedule when BACKUP_ENABLED=true.
 */
export const onInit = async (payload: Payload) => {
  if (process.env.NEXT_PHASE === 'phase-production-build') return

  if (process.env.SEED_ON_FIRST_START !== 'false' && activePack.seed) {
    try {
      if (await isEmptySite(payload)) {
        payload.logger.info(`[odysseystoa] empty site: loading starter content of pack "${activePack.id}"`)
        const report = await importBundle(payload, activePack.seed, { mediaDir: packMediaDir(activePack) })
        for (const w of report.warnings) payload.logger.warn(`[odysseystoa seed] ${w}`)
      }
    } catch (err) {
      payload.logger.error({ err, msg: '[odysseystoa] loading starter content failed' })
    }
  }

  await backfillDragOrder(payload)
  scheduleBackups(payload)
}

/**
 * Spotlights and team members moved from an "order" number to drag-and-drop order (`_order`).
 * Entries saved before that have no `_order` yet: give them one, keeping their old sequence.
 * Runs on every start and does nothing once every entry has a position.
 */
export const backfillDragOrder = async (payload: Payload) => {
  for (const collection of ['spotlights', 'team-members'] as const) {
    try {
      const { docs } = await payload.find({
        collection,
        where: { _order: { exists: false } },
        sort: ['order', 'createdAt'],
        limit: 500,
        depth: 0,
        overrideAccess: true,
        select: {},
      })
      // An empty update is enough: Payload's own hook assigns the next position on save.
      for (const doc of docs) {
        await payload.update({ collection, id: doc.id, data: {}, overrideAccess: true })
      }
      if (docs.length) payload.logger.info(`[odysseystoa] gave ${docs.length} ${collection} a drag-and-drop position`)
    } catch (err) {
      payload.logger.error({ err, msg: `[odysseystoa] could not set the order of ${collection}` })
    }
  }
}
