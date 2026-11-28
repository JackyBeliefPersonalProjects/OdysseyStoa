/**
 * OdysseyStoa command line. Run with `pnpm odyssey <command>`.
 *
 *   export <file> [--private] [--passphrase <p>]   write a .ostoa archive of the whole site
 *   import <file> [--replace] [--private] [--passphrase <p>]
 *   seed [--replace]                               load the active pack's starter content
 *   backup                                         one backup now (see src/portability/backup.ts)
 *   packs                                          list vertical packs
 *
 * Uses DATABASE_URL / MEDIA_DIR / ODYSSEY_PACK from the environment (.env is loaded).
 */
import 'dotenv/config'
import fs from 'fs/promises'
import { getPayload } from 'payload'

const args = process.argv.slice(2)
const cmd = args[0]
const flag = (name: string) => args.includes(`--${name}`)
const opt = (name: string) => {
  const i = args.indexOf(`--${name}`)
  return i >= 0 ? args[i + 1] : undefined
}

const usage = () => {
  console.log('Usage: pnpm odyssey <export|import|seed|backup|packs> …  (see scripts/odyssey.ts)')
  process.exit(1)
}

const main = async () => {
  if (!cmd) usage()
  if (cmd === 'packs') {
    const { packs, activePack } = await import('../src/packs')
    for (const p of packs) console.log(`${p.id === activePack.id ? '*' : ' '} ${p.id.padEnd(16)} ${p.label.en} / ${p.label.zh}`)
    return
  }

  // The CLI decides what goes in: never auto-load starter content on start (it would block import).
  process.env.SEED_ON_FIRST_START = 'false'
  const { default: config } = await import('../src/payload.config')
  const payload = await getPayload({ config })
  const log = (m: string) => console.log(m)

  if (cmd === 'export') {
    const file = args[1]
    if (!file) usage()
    const { exportSite } = await import('../src/portability/export')
    const { packArchive } = await import('../src/portability/archive')
    const includePrivate = flag('private')
    const passphrase = opt('passphrase')
    if (includePrivate && !passphrase) throw new Error('--private needs --passphrase: inquiries are personal data')
    const { bundle, media } = await exportSite(payload, { includePrivate })
    await fs.writeFile(file, await packArchive(bundle, media, passphrase))
    const counts = Object.entries(bundle.collections).map(([k, v]) => `${k}: ${v.length}`).join(', ')
    log(`Exported to ${file} (${counts})`)
  } else if (cmd === 'import') {
    const file = args[1]
    if (!file) usage()
    const { openArchive } = await import('../src/portability/archive')
    const { importBundle } = await import('../src/portability/import')
    const archive = await openArchive(await fs.readFile(file), opt('passphrase'))
    try {
      const report = await importBundle(payload, archive.bundle, {
        mediaDir: archive.mediaDir,
        replace: flag('replace'),
        includePrivate: flag('private'),
        log,
      })
      log(JSON.stringify(report, null, 2))
    } finally {
      await archive.cleanup()
    }
  } else if (cmd === 'seed') {
    const { activePack, packMediaDir } = await import('../src/packs')
    const { importBundle } = await import('../src/portability/import')
    if (!activePack.seed) throw new Error(`Pack "${activePack.id}" has no starter content`)
    log(JSON.stringify(await importBundle(payload, activePack.seed, { replace: flag('replace'), log, mediaDir: packMediaDir(activePack) }), null, 2))
  } else if (cmd === 'backup') {
    const { runBackup } = await import('../src/portability/backup')
    const r = await runBackup(payload)
    log(`Backup written to ${r.file}${r.uploaded ? ' and uploaded' : ''}`)
  } else {
    usage()
  }
}

main()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error(err instanceof Error ? err.message : err)
    process.exit(1)
  })
