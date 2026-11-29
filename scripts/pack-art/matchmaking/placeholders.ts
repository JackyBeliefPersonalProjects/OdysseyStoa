/**
 * Draws the matchmaking pack's sample images: stylized, faceless portrait illustrations of
 * fictional people, a night-skyline hero and a mixer picture. Every portrait carries a small
 * "Sample" mark so nobody mistakes it for a real member.
 *
 *   pnpm tsx scripts/pack-art/matchmaking/placeholders.ts
 *
 * Writes JPEGs to public/packs/matchmaking/. Replace them with your own photos (same file names)
 * or upload real, consented photos in the admin.
 */
import fs from 'node:fs'
import path from 'node:path'
import sharp from 'sharp'

const OUT = path.resolve(process.cwd(), 'public/packs/matchmaking')

type Hair = 'long' | 'wavy' | 'bob' | 'bun' | 'ponytail' | 'curly' | 'short' | 'side'
type Neck = 'scoop' | 'boat' | 'collar' | 'turtle' | 'blazer'

interface Portrait {
  file: string
  bg: [string, string]
  glow: string
  skin: string
  hair: Hair
  hairColor: string
  outfit: [string, string]
  neck: Neck
  earrings?: boolean
  necklace?: boolean
}

const SKIN = {
  porcelain: '#f3d6c4',
  light: '#eac4a8',
  warm: '#d9a682',
  olive: '#c9966f',
  tan: '#b57f57',
  brown: '#8f5a3c',
  deep: '#6b3f2a',
}

const HAIR = {
  black: '#1b1414',
  espresso: '#3a2219',
  chestnut: '#6b3a22',
  auburn: '#8a3b23',
  honey: '#b98345',
  blonde: '#d8b27a',
  silver: '#b9b3ad',
}

/** Stage backgrounds: deep plum, wine, midnight, ember, rose, teal… */
const BG = {
  plum: ['#2a1030', '#0e0710'],
  wine: ['#4a0f22', '#12060a'],
  midnight: ['#16213e', '#07090f'],
  ember: ['#6d2a1a', '#1d0a07'],
  rose: ['#8c3a4b', '#2a0f16'],
  teal: ['#0f3a3d', '#061214'],
  gold: ['#5a4120', '#140e06'],
  blush: ['#c97a73', '#4a1d22'],
} as const satisfies Record<string, [string, string]>

const people: Portrait[] = [
  {
    file: 'member-sophia.jpg',
    bg: BG.plum,
    glow: '#e9b8ff',
    skin: SKIN.light,
    hair: 'long',
    hairColor: HAIR.black,
    outfit: ['#1d1d2b', '#0c0c14'],
    neck: 'boat',
    earrings: true,
  },
  {
    file: 'member-isabella.jpg',
    bg: BG.ember,
    glow: '#ffbf7a',
    skin: SKIN.olive,
    hair: 'wavy',
    hairColor: HAIR.espresso,
    outfit: ['#9c2233', '#55101b'],
    neck: 'scoop',
    necklace: true,
  },
  {
    file: 'member-meilin.jpg',
    bg: BG.teal,
    glow: '#9fe7e0',
    skin: SKIN.porcelain,
    hair: 'bob',
    hairColor: HAIR.black,
    outfit: ['#e8dccb', '#b9a891'],
    neck: 'collar',
    earrings: true,
  },
  {
    file: 'member-camila.jpg',
    bg: BG.wine,
    glow: '#ff9aa8',
    skin: SKIN.tan,
    hair: 'side',
    hairColor: HAIR.chestnut,
    outfit: ['#121212', '#000000'],
    neck: 'blazer',
    earrings: true,
  },
  {
    file: 'member-hannah.jpg',
    bg: BG.blush,
    glow: '#ffd3c4',
    skin: SKIN.light,
    hair: 'ponytail',
    hairColor: HAIR.espresso,
    outfit: ['#f2e6e0', '#cdb6ac'],
    neck: 'turtle',
    earrings: true,
  },
  {
    file: 'member-olivia.jpg',
    bg: BG.gold,
    glow: '#ffe2a3',
    skin: SKIN.porcelain,
    hair: 'wavy',
    hairColor: HAIR.honey,
    outfit: ['#2f4a3f', '#15241e'],
    neck: 'scoop',
    necklace: true,
  },
  {
    file: 'member-grace.jpg',
    bg: BG.midnight,
    glow: '#9fb8ff',
    skin: SKIN.light,
    hair: 'bun',
    hairColor: HAIR.black,
    outfit: ['#6f1d3a', '#3a0c1e'],
    neck: 'boat',
    earrings: true,
    necklace: true,
  },
  {
    file: 'member-valentina.jpg',
    bg: BG.rose,
    glow: '#ffc2c9',
    skin: SKIN.warm,
    hair: 'curly',
    hairColor: HAIR.auburn,
    outfit: ['#f0d9b5', '#c7a679'],
    neck: 'scoop',
  },
  {
    file: 'member-ava.jpg',
    bg: BG.plum,
    glow: '#ffb3e0',
    skin: SKIN.brown,
    hair: 'curly',
    hairColor: HAIR.black,
    outfit: ['#c99a3b', '#7a5a1c'],
    neck: 'boat',
    earrings: true,
  },
  {
    file: 'member-natalia.jpg',
    bg: BG.midnight,
    glow: '#cfe0ff',
    skin: SKIN.porcelain,
    hair: 'long',
    hairColor: HAIR.blonde,
    outfit: ['#24304f', '#101629'],
    neck: 'turtle',
    earrings: true,
  },
  {
    file: 'member-jasmine.jpg',
    bg: BG.ember,
    glow: '#ffcf8a',
    skin: SKIN.tan,
    hair: 'long',
    hairColor: HAIR.espresso,
    outfit: ['#0f4f4a', '#062a27'],
    neck: 'scoop',
    earrings: true,
    necklace: true,
  },
  {
    file: 'member-lucia.jpg',
    bg: BG.wine,
    glow: '#ffb59a',
    skin: SKIN.olive,
    hair: 'bob',
    hairColor: HAIR.chestnut,
    outfit: ['#e9e1d6', '#b5a896'],
    neck: 'blazer',
    earrings: true,
  },
  {
    file: 'member-daniel.jpg',
    bg: BG.midnight,
    glow: '#a9c4ff',
    skin: SKIN.light,
    hair: 'short',
    hairColor: HAIR.black,
    outfit: ['#22252c', '#0d0f13'],
    neck: 'blazer',
  },
  {
    file: 'member-marcus.jpg',
    bg: BG.gold,
    glow: '#ffd690',
    skin: SKIN.deep,
    hair: 'short',
    hairColor: HAIR.black,
    outfit: ['#e9e4dc', '#b9b0a3'],
    neck: 'collar',
  },
  {
    file: 'member-kevin.jpg',
    bg: BG.teal,
    glow: '#a6f0e6',
    skin: SKIN.light,
    hair: 'short',
    hairColor: HAIR.espresso,
    outfit: ['#3b4a6b', '#1c2538'],
    neck: 'turtle',
  },
  {
    file: 'member-alejandro.jpg',
    bg: BG.ember,
    glow: '#ffbb80',
    skin: SKIN.olive,
    hair: 'short',
    hairColor: HAIR.espresso,
    outfit: ['#1a1a1a', '#050505'],
    neck: 'collar',
  },
  // Matchmakers (team)
  {
    file: 'team-evelyn.jpg',
    bg: BG.gold,
    glow: '#ffe0a0',
    skin: SKIN.light,
    hair: 'side',
    hairColor: HAIR.silver,
    outfit: ['#1b1b1f', '#060607'],
    neck: 'blazer',
    earrings: true,
    necklace: true,
  },
  {
    file: 'team-rosa.jpg',
    bg: BG.rose,
    glow: '#ffc0b0',
    skin: SKIN.tan,
    hair: 'wavy',
    hairColor: HAIR.black,
    outfit: ['#7d1f2d', '#3d0c15'],
    neck: 'blazer',
    earrings: true,
  },
  {
    file: 'team-iris.jpg',
    bg: BG.teal,
    glow: '#b5efe7',
    skin: SKIN.porcelain,
    hair: 'bob',
    hairColor: HAIR.espresso,
    outfit: ['#efe6da', '#c4b6a3'],
    neck: 'blazer',
    earrings: true,
  },
]

/** Small deterministic random numbers so the pictures never change between runs. */
const rng = (seed: number) => () => {
  seed |= 0
  seed = (seed + 0x6d2b79f5) | 0
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296
}
const hash = (s: string) => [...s].reduce((h, c) => (Math.imul(h, 31) + c.charCodeAt(0)) | 0, 7)

/** Mix a hex colour toward black (amt < 0) or white (amt > 0). */
const shade = (hex: string, amt: number) => {
  const n = parseInt(hex.slice(1), 16)
  const ch = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((c) =>
    Math.round(amt < 0 ? c * (1 + amt) : c + (255 - c) * amt),
  )
  return `#${ch.map((c) => c.toString(16).padStart(2, '0')).join('')}`
}

const bokeh = (
  rand: () => number,
  w: number,
  h: number,
  colors: string[],
  count: number,
  maxR: number,
) =>
  Array.from({ length: count }, () => {
    const r = 6 + rand() * maxR
    const c = colors[Math.floor(rand() * colors.length)]
    return `<circle cx="${(rand() * w).toFixed(0)}" cy="${(rand() * h).toFixed(0)}" r="${r.toFixed(0)}" fill="${c}" opacity="${(0.12 + rand() * 0.3).toFixed(2)}"/>`
  }).join('')

const hairBack = (p: Portrait) => {
  const c = `url(#hair)`
  switch (p.hair) {
    case 'long':
      return `<path d="M268 390 Q256 222 400 214 Q544 222 532 390 L566 790 Q400 846 234 790 Z" fill="${c}"/>`
    case 'wavy':
      return `<path d="M264 392 Q250 220 400 212 Q550 220 536 392 Q590 470 548 560 Q600 650 552 740 Q470 800 400 790 Q330 800 248 740 Q200 650 252 560 Q210 470 264 392 Z" fill="${c}"/>`
    case 'side':
      return `<path d="M272 392 Q262 226 404 216 Q548 226 532 392 L548 640 Q520 690 470 660 L330 660 Q282 690 254 640 Z" fill="${c}"/>`
    case 'bob':
      return `<path d="M276 392 Q268 226 400 220 Q532 226 524 392 L536 548 Q400 574 264 548 Z" fill="${c}"/>`
    case 'bun':
      return `<circle cx="400" cy="214" r="66" fill="${c}"/>`
    case 'ponytail':
      return `<path d="M470 250 Q600 260 590 420 Q584 560 520 640 Q548 520 520 420 Q506 320 460 290 Z" fill="${c}"/>`
    case 'curly': {
      const dots = Array.from({ length: 22 }, (_, i) => {
        const a = (i / 22) * Math.PI * 2
        const x = 400 + Math.cos(a) * 150
        const y = 400 + Math.sin(a) * 170
        return y > 600
          ? ''
          : `<circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="58" fill="${c}"/>`
      }).join('')
      return `<ellipse cx="400" cy="400" rx="170" ry="190" fill="${c}"/>${dots}`
    }
    default:
      return ''
  }
}

const hairFront = (p: Portrait) => {
  const c = `url(#hair)`
  switch (p.hair) {
    case 'short':
      return `<path d="M298 372 Q286 238 404 234 Q520 238 506 368 Q500 312 470 296 Q420 316 360 300 Q312 310 298 372 Z" fill="${c}"/>`
    case 'side':
      return `<path d="M296 400 Q284 246 408 240 Q524 246 506 372 Q470 292 380 300 Q326 330 296 400 Z" fill="${c}"/>`
    case 'curly':
      return `<path d="M290 380 Q300 250 400 248 Q500 250 510 380 Q470 300 400 304 Q330 300 290 380 Z" fill="${c}"/>`
    case 'bun':
    case 'ponytail':
      return `<path d="M298 378 Q290 248 400 244 Q510 248 502 378 Q480 300 400 292 Q320 300 298 378 Z" fill="${c}"/>`
    default:
      return `<path d="M294 392 Q286 244 400 238 Q514 244 506 392 Q484 300 418 290 Q360 320 294 392 Z" fill="${c}"/>`
  }
}

const neckline = (p: Portrait) => {
  const skin = `url(#skin)`
  switch (p.neck) {
    case 'scoop':
      return `<path d="M330 660 Q400 770 470 660 Z" fill="${skin}"/>`
    case 'boat':
      return `<path d="M300 668 Q400 720 500 668 Q400 690 300 668 Z" fill="${skin}"/>`
    case 'collar':
      return `<path d="M362 660 L400 736 L438 660 Z" fill="${skin}"/><path d="M350 652 L400 740 L372 760 L330 676 Z M450 652 L400 740 L428 760 L470 676 Z" fill="${shade(p.outfit[0], 0.25)}"/>`
    case 'turtle':
      return `<path d="M352 600 L448 600 L456 690 Q400 712 344 690 Z" fill="${shade(p.outfit[0], 0.08)}"/>`
    case 'blazer':
      return `<path d="M346 660 L400 790 L454 660 Z" fill="${shade(p.outfit[0], 0.5)}"/><path d="M338 662 L400 800 L360 860 L286 700 Z M462 662 L400 800 L440 860 L514 700 Z" fill="${shade(p.outfit[0], -0.25)}"/>`
  }
}

const portraitSvg = (p: Portrait) => {
  const rand = rng(hash(p.file))
  const [b1, b2] = p.bg
  const up = p.hair === 'bun' || p.hair === 'ponytail' || p.hair === 'bob' || p.hair === 'short'
  return `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="1000" viewBox="0 0 800 1000">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="0.3" y2="1"><stop offset="0" stop-color="${b1}"/><stop offset="1" stop-color="${b2}"/></linearGradient>
    <radialGradient id="glow" cx="0.72" cy="0.2" r="0.7"><stop offset="0" stop-color="${p.glow}" stop-opacity="0.55"/><stop offset="1" stop-color="${p.glow}" stop-opacity="0"/></radialGradient>
    <linearGradient id="skin" x1="0" y1="0" x2="1" y2="0.4"><stop offset="0" stop-color="${shade(p.skin, 0.12)}"/><stop offset="1" stop-color="${shade(p.skin, -0.12)}"/></linearGradient>
    <linearGradient id="hair" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${shade(p.hairColor, 0.18)}"/><stop offset="1" stop-color="${shade(p.hairColor, -0.25)}"/></linearGradient>
    <linearGradient id="outfit" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${p.outfit[0]}"/><stop offset="1" stop-color="${p.outfit[1]}"/></linearGradient>
    <linearGradient id="rim" x1="1" y1="0" x2="0" y2="0"><stop offset="0" stop-color="${p.glow}" stop-opacity="0.45"/><stop offset="0.35" stop-color="${p.glow}" stop-opacity="0"/></linearGradient>
    <filter id="blur" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="7"/></filter>
    <filter id="soft"><feGaussianBlur stdDeviation="1.2"/></filter>
  </defs>
  <rect width="800" height="1000" fill="url(#bg)"/>
  <rect width="800" height="1000" fill="url(#glow)"/>
  <g filter="url(#blur)">${bokeh(rand, 800, 1000, [p.glow, '#ffffff', '#ffd9a0'], 26, 34)}</g>
  <g filter="url(#soft)" transform="translate(400 1000) scale(1.12) translate(-400 -1000)">
    ${hairBack(p)}
    <path d="M96 1000 C104 760 214 640 330 602 L470 602 C586 640 696 760 704 1000 Z" fill="url(#outfit)"/>
    <path d="M354 470 L354 584 Q400 628 446 584 L446 470 Z" fill="${shade(p.skin, -0.18)}"/>
    <g transform="translate(0 -60)">${neckline(p)}</g>
    ${up ? `<ellipse cx="300" cy="394" rx="16" ry="26" fill="${shade(p.skin, -0.08)}"/><ellipse cx="500" cy="394" rx="16" ry="26" fill="${shade(p.skin, -0.14)}"/>` : ''}
    <ellipse cx="400" cy="382" rx="100" ry="126" fill="url(#skin)"/>
    <ellipse cx="352" cy="432" rx="22" ry="12" fill="#e0717a" opacity="0.18"/>
    <ellipse cx="448" cy="432" rx="22" ry="12" fill="#e0717a" opacity="0.18"/>
    <path d="M346 396 Q362 408 378 396 M422 396 Q438 408 454 396" stroke="${shade(p.hairColor, -0.2)}" stroke-width="4" stroke-linecap="round" fill="none" opacity="0.8"/>
    <path d="M342 366 Q362 356 382 362 M418 362 Q438 356 458 366" stroke="${shade(p.hairColor, 0)}" stroke-width="5" stroke-linecap="round" fill="none" opacity="0.7"/>
    <path d="M394 420 Q400 432 406 420" stroke="${shade(p.skin, -0.3)}" stroke-width="3" stroke-linecap="round" fill="none" opacity="0.6"/>
    <path d="M378 458 Q400 450 422 458 Q400 474 378 458 Z" fill="${shade('#b5485a', p.skin === SKIN.deep || p.skin === SKIN.brown ? -0.3 : 0)}" opacity="0.75"/>
    ${hairFront(p)}
    ${p.earrings && up ? `<circle cx="300" cy="432" r="7" fill="#e9c46a"/><circle cx="500" cy="432" r="7" fill="#e9c46a"/>` : ''}
    ${p.necklace ? `<path d="M352 608 Q400 664 448 608" stroke="#e9c46a" stroke-width="3" fill="none"/><circle cx="400" cy="648" r="6" fill="#f4dc9a"/>` : ''}
    <rect width="800" height="1000" fill="url(#rim)" opacity="0.5"/>
  </g>
  <g font-family="DejaVu Sans, Arial, sans-serif" font-size="17" letter-spacing="2">
    <rect x="480" y="24" width="292" height="36" rx="18" fill="#000000" opacity="0.4"/>
    <text x="626" y="48" fill="#ffffff" opacity="0.85" text-anchor="middle">SAMPLE · ILLUSTRATION</text>
  </g>
</svg>`
}

const skylineSvg = () => {
  const rand = rng(42)
  const W = 1800
  const H = 1000
  let x = -20
  let spire = false
  const towers: string[] = []
  const windows: string[] = []
  while (x < W) {
    const w = 50 + rand() * 110
    const h = 220 + rand() * (x > 700 && x < 1000 ? 520 : 360)
    const top = H - h
    towers.push(
      `<rect x="${x.toFixed(0)}" y="${top.toFixed(0)}" width="${w.toFixed(0)}" height="${h.toFixed(0)}" fill="#0b0810"/>`,
    )
    if (!spire && h > 600) {
      spire = true
      towers.push(
        `<path d="M${(x + w * 0.2).toFixed(0)} ${top.toFixed(0)} L${(x + w / 2).toFixed(0)} ${(top - 120).toFixed(0)} L${(x + w * 0.8).toFixed(0)} ${top.toFixed(0)} Z" fill="#0b0810"/>`,
      )
    } else if (rand() > 0.85)
      towers.push(
        `<rect x="${(x + w / 2 - 3).toFixed(0)}" y="${(top - 60).toFixed(0)}" width="6" height="60" fill="#0b0810"/>`,
      )
    for (let wy = top + 18; wy < H - 20; wy += 22) {
      for (let wx = x + 10; wx < x + w - 12; wx += 16) {
        if (rand() > 0.72)
          windows.push(
            `<rect x="${wx.toFixed(0)}" y="${wy.toFixed(0)}" width="7" height="10" fill="${rand() > 0.5 ? '#f6c56d' : '#ffdca8'}" opacity="${(0.35 + rand() * 0.55).toFixed(2)}"/>`,
          )
      }
    }
    x += w + 4 + rand() * 18
  }
  // One tall, stepped tower with a spire on the right, so the skyline has a focal point.
  const tx = 1290
  towers.push(
    `<path d="M${tx} ${H} L${tx} 300 L${tx + 14} 300 L${tx + 14} 240 L${tx + 28} 240 L${tx + 28} 190 L${tx + 46} 110 L${tx + 64} 190 L${tx + 64} 240 L${tx + 78} 240 L${tx + 78} 300 L${tx + 92} 300 L${tx + 92} ${H} Z" fill="#0b0810"/>`,
  )
  for (let wy = 320; wy < H - 20; wy += 22)
    windows.push(
      `<rect x="${tx + 20}" y="${wy}" width="52" height="3" fill="#f6c56d" opacity="${(0.25 + rand() * 0.4).toFixed(2)}"/>`,
    )
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
  <defs>
    <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0a0612"/><stop offset="0.55" stop-color="#2b0f2a"/><stop offset="1" stop-color="#6a2438"/></linearGradient>
    <radialGradient id="moon" cx="0.78" cy="0.22" r="0.35"><stop offset="0" stop-color="#ffd7a1" stop-opacity="0.5"/><stop offset="1" stop-color="#ffd7a1" stop-opacity="0"/></radialGradient>
    <filter id="blur"><feGaussianBlur stdDeviation="14"/></filter>
  </defs>
  <rect width="${W}" height="${H}" fill="url(#sky)"/>
  <rect width="${W}" height="${H}" fill="url(#moon)"/>
  ${towers.join('')}
  ${windows.join('')}
  <g filter="url(#blur)">${bokeh(rand, W, H, ['#f6c56d', '#ff9fb0', '#ffe3b8'], 40, 60)}</g>
</svg>`
}

const mixerSvg = () => {
  const rand = rng(7)
  const W = 1200
  const H = 900
  const glass = (cx: number, tilt: number, liquid: string) => `
    <g transform="translate(${cx} 470) rotate(${tilt})">
      <path d="M-150 -170 Q0 -60 150 -170 Z" fill="${liquid}" opacity="0.92"/>
      <path d="M-160 -180 Q0 -40 160 -180" stroke="#f7e7c8" stroke-width="6" fill="none" opacity="0.9"/>
      <path d="M-6 -82 L-6 230 L6 230 L6 -82 Z" fill="#f7e7c8" opacity="0.85"/>
      <ellipse cx="0" cy="236" rx="96" ry="16" fill="#f7e7c8" opacity="0.85"/>
    </g>`
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#3a0d1e"/><stop offset="1" stop-color="#0c0508"/></linearGradient>
    <radialGradient id="glow" cx="0.5" cy="0.35" r="0.6"><stop offset="0" stop-color="#ffb46b" stop-opacity="0.55"/><stop offset="1" stop-color="#ffb46b" stop-opacity="0"/></radialGradient>
    <filter id="blur"><feGaussianBlur stdDeviation="12"/></filter>
  </defs>
  <rect width="${W}" height="${H}" fill="url(#bg)"/>
  <rect width="${W}" height="${H}" fill="url(#glow)"/>
  <g filter="url(#blur)">${bokeh(rand, W, H, ['#f6c56d', '#ff8fa3', '#ffe3b8'], 46, 56)}</g>
  ${glass(470, -8, '#d9a441')}
  ${glass(730, 8, '#c2384f')}
  <rect x="0" y="760" width="${W}" height="140" fill="#000" opacity="0.35"/>
</svg>`
}

async function main() {
  fs.mkdirSync(OUT, { recursive: true })
  const jobs: [string, string][] = [
    ...people.map((p) => [p.file, portraitSvg(p)] as [string, string]),
    ['hero-skyline.jpg', skylineSvg()],
    ['mixer.jpg', mixerSvg()],
  ]
  for (const [file, svg] of jobs) {
    await sharp(Buffer.from(svg)).jpeg({ quality: 84, mozjpeg: true }).toFile(path.join(OUT, file))
    console.log('wrote', file)
  }
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})
