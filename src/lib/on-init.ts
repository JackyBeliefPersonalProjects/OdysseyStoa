import type { Payload } from 'payload'
import { activePack, packMediaDir } from '@/packs'
import { scheduleBackups } from '@/portability/backup'
import { importBundle, isEmptySite } from '@/portability/import'

/**
 * Runs once when Payload starts.
 *  - Fresh install: load the active pack's starter content (disable with SEED_ON_FIRST_START=false).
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

  scheduleBackups(payload)
}
