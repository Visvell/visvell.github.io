// Builds the web brand assets from the owner's files in ../websitte image and video:
//  - transparent logo PNGs (gold / metallic / ivory / brown) cut out of the green mockup
//  - V-only mark + favicon
//  - hero alcove background (WebP, 2 sizes)
//  - travertine texture for the 3D pieces
// Run: node scripts/make-brand-assets.mjs
import sharp from 'sharp'
import { mkdir } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)))
const src = path.resolve(root, '..', 'websitte image and video')
const out = path.join(root, 'public', 'brand')
const media = path.join(root, 'public', 'media')
await mkdir(out, { recursive: true })

// ---------- logo cut-out ----------
const logoFile = path.join(src, 'VISVELL logo (original).png')
// Light blur first so the gold foil grain doesn't punch holes in the mask.
const { data, info } = await sharp(logoFile).removeAlpha().blur(2.4).raw().toBuffer({ resolveWithObject: true })
const { width: W, height: H } = info
const alpha = Buffer.alloc(W * H)
for (let i = 0; i < W * H; i++) {
  const r = data[i * 3]
  const g = data[i * 3 + 1]
  const b = data[i * 3 + 2]
  // Gold has red well above blue; the green background has blue/green above red.
  // A steep smoothstep gives crisp, flat edges and fills the foil grain (no texture).
  const m = r - b
  let a = (m - 14) / 22
  a = Math.max(0, Math.min(1, a))
  a = a * a * (3 - 2 * a)
  if (g > r + 6) a = 0
  alpha[i] = Math.round(a * 255)
}

const crops = {
  full: { left: 520, top: 460, width: 1120, height: 1110 }, // ring + wordmark
  emblem: { left: 600, top: 485, width: 845, height: 845 }, // ring only
  v: { left: 670, top: 670, width: 700, height: 610, tri: [[712, 700], [1330, 700], [1028, 1262]] }, // V only, for small sizes
}

function gradientRGB(x, y, w, h, metallic) {
  if (!metallic) return [192, 138, 74] // flat amber gold #C08A4A
  const t = (x / w) * 0.55 + (y / h) * 0.45
  const stops = [
    [0, [240, 211, 150]],
    [0.35, [214, 168, 98]],
    [0.6, [192, 138, 74]],
    [0.8, [229, 192, 128]],
    [1, [150, 101, 48]],
  ]
  for (let s = 1; s < stops.length; s++) {
    if (t <= stops[s][0]) {
      const [t0, c0] = stops[s - 1]
      const [t1, c1] = stops[s]
      const k = (t - t0) / (t1 - t0)
      return c0.map((c, j) => Math.round(c + (c1[j] - c) * k))
    }
  }
  return stops.at(-1)[1]
}

function inTri(px, py, tri, margin) {
  // inside test against each edge, pushed outwards by margin
  for (let i = 0; i < 3; i++) {
    const [ax, ay] = tri[i]
    const [bx, by] = tri[(i + 1) % 3]
    const [cx, cy] = tri[(i + 2) % 3]
    const ex = bx - ax
    const ey = by - ay
    const len = Math.hypot(ex, ey)
    const side = (ex * (py - ay) - ey * (px - ax)) / len
    const ref = ex * (cy - ay) - ey * (cx - ax) > 0 ? 1 : -1
    if (side * ref < -margin) return false
  }
  return true
}

async function writeLogo(name, crop, color) {
  const { left, top, width, height } = crop
  const px = Buffer.alloc(width * height * 4)
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      let a = alpha[(top + y) * W + (left + x)]
      if (crop.tri && !inTri(left + x, top + y, crop.tri, 4)) a = 0
      const o = (y * width + x) * 4
      const rgb = color === 'metallic' ? gradientRGB(x, y, width, height, true) : color
      px[o] = rgb[0]
      px[o + 1] = rgb[1]
      px[o + 2] = rgb[2]
      px[o + 3] = a
    }
  }
  const img = sharp(px, { raw: { width, height, channels: 4 } }).trim({ threshold: 1 })
  await img.png({ compressionLevel: 9 }).toFile(path.join(out, `${name}.png`))
  console.log('wrote', name)
}

const GOLD = [192, 138, 74]
const IVORY = [250, 245, 238]
const BROWN = [74, 46, 36]
await writeLogo('logo-full-gold', crops.full, GOLD)
await writeLogo('logo-full-metallic', crops.full, 'metallic')
await writeLogo('logo-full-ivory', crops.full, IVORY)
await writeLogo('logo-full-brown', crops.full, BROWN)
await writeLogo('logo-emblem-gold', crops.emblem, GOLD)
await writeLogo('logo-emblem-metallic', crops.emblem, 'metallic')
await writeLogo('logo-emblem-ivory', crops.emblem, IVORY)
await writeLogo('logo-emblem-brown', crops.emblem, BROWN)
await writeLogo('logo-v-gold', crops.v, GOLD)
await writeLogo('logo-v-brown', crops.v, BROWN)

// favicon: V mark on terracotta square
const vMark = await sharp(path.join(out, 'logo-v-gold.png')).resize(96, 96, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } }).toBuffer()
await sharp({ create: { width: 128, height: 128, channels: 4, background: { r: 74, g: 46, b: 36, alpha: 1 } } })
  .composite([{ input: vMark, top: 18, left: 16 }])
  .png()
  .toFile(path.join(out, 'favicon.png'))
console.log('wrote favicon')

// ---------- hero background ----------
const alcove = path.join(src, 'Sunlit Mediterranean Alcove Still Life1.png')
for (const w of [2000, 1000]) {
  await sharp(alcove).resize({ width: w }).webp({ quality: 80 }).toFile(path.join(media, `hero-alcove-${w}.webp`))
}
console.log('wrote hero background')

// ---------- travertine texture (first frame of the GIF) ----------
await sharp(path.join(src, 'Animated Travertine Texture Grid.gif'), { pages: 1 })
  .resize({ width: 1024 })
  .jpeg({ quality: 82 })
  .toFile(path.join(media, 'travertine.jpg'))
console.log('wrote travertine texture')
