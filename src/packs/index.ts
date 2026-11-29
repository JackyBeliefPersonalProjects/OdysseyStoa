import path from 'path'
import { coffeePack } from './coffee'
import { generalPack } from './general'
import { matchmakingPack } from './matchmaking'
import type { VerticalPack } from './types'

export type { VerticalPack } from './types'

/**
 * Every pack in this build. Add new packs here; each one's schema additions are always merged
 * (see `VerticalPack`), and ODYSSEY_PACK picks the active one.
 */
export const packs: VerticalPack[] = [generalPack, coffeePack, matchmakingPack]

const byId = new Map(packs.map((p) => [p.id, p]))
if (byId.size !== packs.length) throw new Error('[odysseystoa] duplicate pack id')

const requested = process.env.ODYSSEY_PACK || 'general'
if (!byId.has(requested)) {
  throw new Error(`[odysseystoa] unknown ODYSSEY_PACK "${requested}". Available: ${packs.map((p) => p.id).join(', ')}`)
}

/** The pack this deployment runs. */
export const activePack: VerticalPack = byId.get(requested)!

export const getPack = (id: string) => byId.get(id)

/** Absolute folder of a pack's starter images, if it has any. */
export const packMediaDir = (pack: VerticalPack) => (pack.seedMediaDir ? path.resolve(process.cwd(), pack.seedMediaDir) : undefined)
