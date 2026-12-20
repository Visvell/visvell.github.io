// Clean vector redraw of the VISVELL logo (owner's crossed V inside the ring).
// Fix asked by the owner: the upper corners of both V's sit on one straight horizontal line.
// Everything is clipped at y = 0 of the V, so every top edge is exactly level.
// Writes public/brand/visvell-mark.svg (V only), visvell-emblem.svg (ring + V), PNG renders and favicons.
// Run: node scripts/make-logo-svg.mjs
import sharp from 'sharp'
import { writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)))
const out = path.join(root, 'public', 'brand')

const W = 47 // stroke width of the V (in V units, V is 900 wide)
const H = W / 2

// inset a convex polygon (clockwise in screen coords) by d
function inset(pts, d) {
  const n = pts.length
  const lines = pts.map((p, i) => {
    const q = pts[(i + 1) % n]
    const dx = q[0] - p[0]
    const dy = q[1] - p[1]
    const len = Math.hypot(dx, dy)
    const nx = -dy / len
    const ny = dx / len // inward normal for clockwise screen polygon
    return [p[0] + nx * d, p[1] + ny * d, dx, dy]
  })
  return lines.map((l, i) => {
    const m = lines[(i - 1 + n) % n]
    // intersect line m and line l
    const [x1, y1, dx1, dy1] = m
    const [x2, y2, dx2, dy2] = l
    const den = dx1 * dy2 - dy1 * dx2
    const t = ((x2 - x1) * dy2 - (y2 - y1) * dx2) / den
    return [x1 + dx1 * t, y1 + dy1 * t]
  })
}
const pt = (p) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`

// Left V: a triangle. Top edge on y = 0.
const tri = [
  [0, 0],
  [452, 0],
  [226, 392],
]
const triC = inset(tri, H)
// Big V (right): top bar, outer right arm to the tip, left arm up to the cut under the triangle
const outer = [
  [676, H],
  [880, H],
  [450, 772],
  [262, 442],
]
// Inner V of the big V: from its top-left corner down to the inner tip, then up into the triangle's side
const inner = [
  [700, -32],
  [432, 456],
  [302, 228],
]
// small flag inside the triangle (the "bird" detail of the original)
const flag = 'M208,94 L268,94 L308,160 L322,196 L300,206 L254,124 L230,124 Z'

function vGroup(fill) {
  return `<g fill="none" stroke="${fill}" stroke-width="${W}" stroke-linejoin="miter" stroke-miterlimit="10" clip-path="url(#vtop)">
    <polygon points="${triC.map(pt).join(' ')}"/>
    <polyline points="${outer.map(pt).join(' ')}"/>
    <polyline points="${inner.map(pt).join(' ')}"/>
  </g>
  <path d="${flag}" fill="${fill}"/>`
}
const clip = `<clipPath id="vtop"><rect x="-200" y="0" width="1400" height="1000"/></clipPath>`

const GOLD = '#C08A4A'

function markSvg(fill = GOLD) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-20 -20 940 834" role="img" aria-label="VISVELL"><defs>${clip}</defs>${vGroup(fill)}</svg>`
}

// Emblem: ring system around the V
const R = 577
function arcPath(r, a0, a1) {
  const rad = (a) => (a * Math.PI) / 180
  const p0 = [Math.cos(rad(a0)) * r, -Math.sin(rad(a0)) * r]
  const p1 = [Math.cos(rad(a1)) * r, -Math.sin(rad(a1)) * r]
  const large = a1 - a0 > 180 ? 1 : 0
  return `M${pt(p0)} A${r},${r} 0 ${large} 0 ${pt(p1)}`
}
function ringWithGaps(r, gap, w, stroke) {
  const cuts = [0, 90, 180, 360]
  let d = ''
  for (let i = 0; i < 3; i++) d += arcPath(r, cuts[i] + gap, cuts[i + 1] - (i === 2 ? gap : gap)) + ' '
  return `<path d="${d}" fill="none" stroke="${stroke}" stroke-width="${w}" stroke-linecap="round"/>`
}
function chevrons(stroke) {
  let s = ''
  for (const deg of [90, 180, 0]) {
    s += `<g transform="rotate(${-deg + 90})">`
    for (const [r, half] of [
      [470, 44],
      [506, 34],
    ]) {
      s += `<polyline points="${-half},${-r - 16} 0,${-r + 14} ${half},${-r - 16}" fill="none" stroke="${stroke}" stroke-width="7" stroke-linejoin="miter"/>`
    }
    s += `<circle cx="0" cy="${-548}" r="7" fill="${stroke}"/></g>`
  }
  return s
}
function emblemSvg(fill = GOLD) {
  const vx = -450
  const vy = -0.455 * R
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${-R - 14} ${-R - 14} ${2 * R + 28} ${2 * R + 28}" role="img" aria-label="VISVELL"><defs>${clip}</defs>
  <circle r="${R}" fill="none" stroke="${fill}" stroke-width="9"/>
  ${ringWithGaps(R - 57, 9, 6, fill)}
  ${ringWithGaps(R - 103, 14, 6, fill)}
  ${chevrons(fill)}
  <g transform="translate(${vx * 0.96},${vy * 0.97}) scale(0.96)">${vGroup(fill)}</g>
</svg>`
}

const tones = { gold: GOLD, brown: '#4A2E24', ivory: '#FFFDF8', ink: '#221B17' }
for (const [k, c] of Object.entries(tones)) {
  await writeFile(path.join(out, `visvell-mark-${k}.svg`), markSvg(c))
  await writeFile(path.join(out, `visvell-emblem-${k}.svg`), emblemSvg(c))
}
// metallic emblem for the large uses
const metal = `url(#gm)`
const metalDefs = `<linearGradient id="gm" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#F3D9A4"/><stop offset=".38" stop-color="#C99A55"/><stop offset=".62" stop-color="#E8C88C"/><stop offset="1" stop-color="#9A6A2E"/></linearGradient>`
await writeFile(
  path.join(out, 'visvell-emblem-metallic.svg'),
  emblemSvg(metal).replace('<defs>', `<defs>${metalDefs.replace('x2="1" y2="1"', 'x2="1" y2="1" gradientUnits="objectBoundingBox"')}`),
)
await writeFile(path.join(out, 'visvell-mark-metallic.svg'), markSvg(metal).replace('<defs>', `<defs>${metalDefs}`))

// PNG renders
const png = (svg, size, file, bg) =>
  sharp(Buffer.from(svg), { density: 300 })
    .resize(size, size, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .flatten(bg ? { background: bg } : false)
    .png()
    .toFile(path.join(out, file))

await png(emblemSvg(GOLD), 1024, 'visvell-emblem-gold.png')
await png(markSvg(GOLD), 512, 'visvell-mark-gold.png')

// favicons: gold V on warm white rounded tile
async function tile(size, file) {
  const inner = await sharp(Buffer.from(markSvg('#B07A36')), { density: 300 })
    .resize(Math.round(size * 0.66), Math.round(size * 0.66), { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .png()
    .toBuffer()
  const r = Math.round(size * 0.22)
  const bg = `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}"><rect width="${size}" height="${size}" rx="${r}" fill="#FFFCF6"/></svg>`
  await sharp(Buffer.from(bg))
    .composite([{ input: inner, gravity: 'center' }])
    .png()
    .toFile(path.join(root, 'public', file))
}
await tile(32, 'favicon-32.png')
await tile(180, 'apple-touch-icon.png')
await tile(192, 'icon-192.png')
await tile(512, 'icon-512.png')
await writeFile(
  path.join(root, 'public', 'favicon.svg'),
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="14" fill="#FFFCF6"/><svg x="10" y="12" width="44" height="40" viewBox="-20 -20 940 834"><defs>${clip}</defs>${vGroup('#B07A36')}</svg></svg>`,
)
console.log('logo svg + png + favicons written')
