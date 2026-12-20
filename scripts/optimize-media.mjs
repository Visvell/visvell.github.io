// Converts the source PNGs in ../websitte image and video into web-ready WebP
// (1600px + 800px widths) inside public/media. Re-run after adding new images:
//   node scripts/optimize-media.mjs
import sharp from 'sharp'
import { copyFile, mkdir, stat } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)))
const src = path.resolve(root, '..', 'websitte image and video')
const out = path.join(root, 'public', 'media')
await mkdir(out, { recursive: true })

const images = {
  'Gold Blueprint to Luxury Villa.png': 'villa',
  'Emerald Garden Perfume Shoot.png': 'perfume',
  'Luxury Jungle Pavilion Showcase.png': 'pavilion',
  'Glowing Forest Showcase Screens.png': 'screens',
  'Emerald-Gold Connected Tech Garden.png': 'techgarden',
}

for (const [file, name] of Object.entries(images)) {
  for (const w of [1600, 800]) {
    const dest = path.join(out, `${name}-${w}.webp`)
    await sharp(path.join(src, file)).resize({ width: w }).webp({ quality: 78 }).toFile(dest)
    console.log(dest, Math.round((await stat(dest)).size / 1024) + 'KB')
  }
}

await copyFile(
  path.join(src, 'watermark-removed-Gold_ring_glowing_on_water_7db4d703_1080p.mp4'),
  path.join(out, 'gold-ring.mp4'),
)
console.log('video copied')
