import crypto from 'crypto'
import fs from 'fs/promises'
import os from 'os'
import path from 'path'
import * as tar from 'tar'
import type { ContentBundle } from './types'

/**
 * `.ostoa` archives: a gzipped tar holding `content.json` and `media/<filename>`. With a
 * passphrase the whole archive is encrypted (AES-256-GCM, key from scrypt), which is required
 * whenever it contains private data such as inquiries.
 */

const MAGIC = Buffer.from('OSTOAENC1')
const SALT_LEN = 16
const IV_LEN = 12
const TAG_LEN = 16

const deriveKey = (passphrase: string, salt: Buffer) => crypto.scryptSync(passphrase, salt, 32, { N: 2 ** 15, r: 8, p: 1, maxmem: 64 * 1024 * 1024 })

export const encrypt = (plain: Buffer, passphrase: string): Buffer => {
  const salt = crypto.randomBytes(SALT_LEN)
  const iv = crypto.randomBytes(IV_LEN)
  const cipher = crypto.createCipheriv('aes-256-gcm', deriveKey(passphrase, salt), iv)
  const body = Buffer.concat([cipher.update(plain), cipher.final()])
  return Buffer.concat([MAGIC, salt, iv, body, cipher.getAuthTag()])
}

export const isEncrypted = (buf: Buffer) => buf.subarray(0, MAGIC.length).equals(MAGIC)

export const decrypt = (buf: Buffer, passphrase: string): Buffer => {
  if (!isEncrypted(buf)) throw new Error('Not an encrypted OdysseyStoa archive')
  let o = MAGIC.length
  const salt = buf.subarray(o, (o += SALT_LEN))
  const iv = buf.subarray(o, (o += IV_LEN))
  const body = buf.subarray(o, buf.length - TAG_LEN)
  const tag = buf.subarray(buf.length - TAG_LEN)
  const decipher = crypto.createDecipheriv('aes-256-gcm', deriveKey(passphrase, salt), iv)
  decipher.setAuthTag(tag)
  try {
    return Buffer.concat([decipher.update(body), decipher.final()])
  } catch {
    throw new Error('Wrong passphrase, or the archive is damaged')
  }
}

export interface MediaFile {
  filename: string
  absPath: string
}

/** Write a bundle and its media files to an archive buffer. */
export const packArchive = async (bundle: ContentBundle, media: MediaFile[], passphrase?: string): Promise<Buffer> => {
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), 'ostoa-out-'))
  try {
    await fs.writeFile(path.join(dir, 'content.json'), JSON.stringify(bundle, null, 2))
    await fs.mkdir(path.join(dir, 'media'))
    for (const m of media) {
      const safe = path.basename(m.filename)
      await fs.copyFile(m.absPath, path.join(dir, 'media', safe)).catch(() => undefined)
    }
    const file = path.join(dir, 'archive.tgz')
    await tar.c({ gzip: true, file, cwd: dir, portable: true }, ['content.json', 'media'])
    const buf = await fs.readFile(file)
    return passphrase ? encrypt(buf, passphrase) : buf
  } finally {
    await fs.rm(dir, { recursive: true, force: true })
  }
}

export interface OpenedArchive {
  bundle: ContentBundle
  mediaDir: string
  cleanup: () => Promise<void>
}

/** Unpack an archive buffer into a temp directory. Call `cleanup()` when done. */
export const openArchive = async (buf: Buffer, passphrase?: string): Promise<OpenedArchive> => {
  if (isEncrypted(buf)) {
    if (!passphrase) throw new Error('This archive is encrypted: a passphrase is required')
    buf = decrypt(buf, passphrase)
  }
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), 'ostoa-in-'))
  const cleanup = () => fs.rm(dir, { recursive: true, force: true })
  try {
    const file = path.join(dir, 'archive.tgz')
    await fs.writeFile(file, buf)
    await tar.x({
      file,
      cwd: dir,
      strict: true,
      // Only regular files and directories; no links or absolute paths.
      filter: (p, entry) => {
        const type = 'type' in entry ? entry.type : undefined
        return (type === 'File' || type === 'Directory') && !path.isAbsolute(p) && !p.split(/[\\/]/).includes('..')
      },
    })
    const bundle = JSON.parse(await fs.readFile(path.join(dir, 'content.json'), 'utf8')) as ContentBundle
    return { bundle, mediaDir: path.join(dir, 'media'), cleanup }
  } catch (err) {
    await cleanup()
    throw err
  }
}
