// Turns the owner's v2 images (../websitte image and video) into web-ready WebP files in public/media.
// Run: node scripts/prepare-v2-media.mjs
import sharp from 'sharp'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)))
const src = path.resolve(root, '..', 'websitte image and video')
const media = path.join(root, 'public', 'media')

// crop: fraction box used to cut away the generator's sparkle mark in the bottom-right corner
const jobs = [
  { file: 'portal.png', name: 'portal', widths: [2400, 1600, 900], q: 78 },
  { file: 'world-villa.png', name: 'world-villa', widths: [2000, 1200, 700] },
  { file: 'world-perfume.png', name: 'world-perfume', widths: [2000, 1200, 700], crop: [0.02, 0, 0.86, 0.86] },
  { file: 'world-flatlay.png', name: 'world-flatlay', widths: [2000, 1200, 700] },
  { file: 'world-screens.png', name: 'world-screens', widths: [2000, 1200, 700], crop: [0.05, 0, 0.86, 0.86] },
  { file: 'world-devices.png', name: 'world-devices', widths: [2000, 1200, 700] },
  { file: 'founder.jpg', name: 'founder', widths: [1200, 700], q: 82 },
]

for (const j of jobs) {
  const input = path.join(src, j.file)
  const meta = await sharp(input).metadata()
  for (const w of j.widths) {
    let img = sharp(input)
    if (j.crop) {
      const [l, t, cw, ch] = j.crop
      img = img.extract({
        left: Math.round(l * meta.width),
        top: Math.round(t * meta.height),
        width: Math.round(cw * meta.width),
        height: Math.round(ch * meta.height),
      })
    }
    await img.resize({ width: w }).webp({ quality: j.q || 76 }).toFile(path.join(media, `${j.name}-${w}.webp`))
  }
  console.log('wrote', j.name)
}

// Social share image (1200x630): the portal with the logo is composed in make-brand-assets; here a plain crop.
await sharp(path.join(src, 'portal.png'))
  .resize(1200, 630, { fit: 'cover', position: 'right' })
  .jpeg({ quality: 82 })
  .toFile(path.join(root, 'public', 'og-base.jpg'))
console.log('wrote og-base')
