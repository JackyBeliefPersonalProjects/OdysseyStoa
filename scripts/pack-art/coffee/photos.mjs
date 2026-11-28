import { readFile, writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'

const root = new URL('../../../', import.meta.url)
const names = [
  'hero-counter', 'hero-hongkong', 'hero-vancouver',
  'beans-colombia', 'beans-ethiopia', 'beans-duo', 'beans-decaf',
  'beans-harbour', 'beans-pacific',
  'drink-oat-latte', 'drink-sesame-latte', 'drink-cortado', 'drink-cold-brew',
  'drink-yuenyeung', 'drink-london-fog',
  'food-pineapple-bun', 'food-nanaimo-bar',
  'merch-bear', 'merch-neon-bear', 'merch-raincoat-bear',
  'merch-mug', 'merch-diner-mug', 'merch-camp-mug',
]

// Read and encode every input before replacing any shipped image.
const outputs = []
for (const name of names) {
  const raw = await readFile(new URL(`incoming-photos/${name}.png`, root))
  const [width, height] = name.startsWith('hero-') ? [1600, 1000] : [1200, 900]
  const encode = (quality) => sharp(raw)
    .rotate()
    .resize(width, height, { fit: 'cover', position: 'centre' })
    .jpeg({ quality, progressive: true })
    .toBuffer()
  let quality = 82
  let buffer = await encode(quality)
  if (buffer.length > 250_000) {
    quality = 76
    buffer = await encode(quality)
  }
  outputs.push({ name, width, height, quality, buffer })
}

for (const { name, width, height, quality, buffer } of outputs) {
  const output = new URL(`public/packs/coffee/${name}.jpg`, root)
  await writeFile(output, buffer)
  console.log(`${fileURLToPath(output)}: ${width}×${height}, quality ${quality}, ${(buffer.length / 1000).toFixed(1)} KB`)
  if (buffer.length > 250_000) console.warn(`Above approximate 250 KB budget: ${name}.jpg`)
}
