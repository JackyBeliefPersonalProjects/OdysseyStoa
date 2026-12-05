/**
 * Mock extra media for the matchmaking pack's sample members, made from the drawn portraits
 * (run placeholders.ts first):
 *
 *   member-<key>-2.jpg   a close-up crop of the portrait
 *   member-<key>-3.jpg   a wider, off-centre framing with softer colours ("another photo")
 *   member-<key>.mp4     a 4-second vertical clip (slow zoom over the portrait, no sound) that
 *                        stands in for a member's short video
 *
 *   pnpm tsx scripts/pack-art/matchmaking/extras.ts      (needs ffmpeg on PATH for the clips)
 *
 * Like the portraits, these are drawings of fictional people, not photos of anyone.
 */
import { execFileSync } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'
import sharp from 'sharp'

const DIR = path.resolve(process.cwd(), 'public/packs/matchmaking')

async function main() {
  const portraits = fs
    .readdirSync(DIR)
    .filter((f) => /^member-[a-z]+\.jpg$/.test(f))
    .sort()
  for (const file of portraits) {
    const src = path.join(DIR, file)
    const base = file.replace(/\.jpg$/, '')
    const { width = 800, height = 1000 } = await sharp(src).metadata()

    // Close-up: the middle 60% of the picture, a little above centre, back at full size.
    await sharp(src)
      .extract({
        left: Math.round(width * 0.2),
        top: Math.round(height * 0.08),
        width: Math.round(width * 0.6),
        height: Math.round(height * 0.6),
      })
      .resize(width, height)
      .jpeg({ quality: 82, mozjpeg: true })
      .toFile(path.join(DIR, `${base}-2.jpg`))

    // "Another photo": a wider, off-centre framing with softer colours.
    await sharp(src)
      .extract({
        left: Math.round(width * 0.04),
        top: Math.round(height * 0.1),
        width: Math.round(width * 0.78),
        height: Math.round(height * 0.78),
      })
      .resize(width, height)
      .modulate({ saturation: 0.7, brightness: 1.06 })
      .jpeg({ quality: 82, mozjpeg: true })
      .toFile(path.join(DIR, `${base}-3.jpg`))

    // Short clip: 9:16, 540×960, 4 s at 24 fps, slow push-in towards the face.
    execFileSync(
      'ffmpeg',
      [
        '-y', '-loglevel', 'error',
        '-loop', '1', '-i', src,
        '-vf',
        [
          'crop=ih*9/16:ih',
          'scale=1080:1920',
          "zoompan=z='min(1+0.0016*on,1.15)':x='iw/2-(iw/zoom/2)':y='ih*0.3-(ih*0.3/zoom)':d=96:s=540x960:fps=24",
          'format=yuv420p',
        ].join(','),
        '-t', '4', '-an',
        '-c:v', 'libx264', '-preset', 'slow', '-crf', '30',
        '-movflags', '+faststart',
        path.join(DIR, `${base}.mp4`),
      ],
      { stdio: 'inherit' },
    )
    console.log('wrote extras for', base)
  }
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})
