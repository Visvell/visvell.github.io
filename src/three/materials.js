import * as THREE from 'three'
import { rng } from '../lib/rng'
export { rng }

const cache = {}

// Procedural travertine: warm cream base, horizontal sediment bands and small pores.
export function travertineTexture(size = 512, seed = 3) {
  const key = `trav${size}${seed}`
  if (cache[key]) return cache[key]
  const r = rng(seed)
  const c = document.createElement('canvas')
  c.width = c.height = size
  const g = c.getContext('2d')
  g.fillStyle = '#e8ddc8'
  g.fillRect(0, 0, size, size)
  for (let i = 0; i < 160; i++) {
    const y = r() * size
    g.fillStyle = `rgba(${170 + r() * 40},${148 + r() * 30},${110 + r() * 26},${0.04 + r() * 0.12})`
    g.fillRect(0, y, size, 1 + r() * 5)
  }
  for (let i = 0; i < 1100; i++) {
    const x = r() * size
    const y = r() * size
    g.fillStyle = `rgba(118,96,66,${0.08 + r() * 0.22})`
    g.beginPath()
    g.ellipse(x, y, 0.5 + r() * 3.2, 0.4 + r() * 1.1, 0, 0, Math.PI * 2)
    g.fill()
  }
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  t.wrapS = t.wrapT = THREE.RepeatWrapping
  t.anisotropy = 4
  cache[key] = t
  return t
}

// Large-format marble with soft gold-grey veins.
export function marbleTexture(size = 1024, seed = 11) {
  const key = `marb${size}${seed}`
  if (cache[key]) return cache[key]
  const r = rng(seed)
  const c = document.createElement('canvas')
  c.width = c.height = size
  const g = c.getContext('2d')
  const grd = g.createLinearGradient(0, 0, size, size)
  grd.addColorStop(0, '#f4efe6')
  grd.addColorStop(1, '#ebe3d4')
  g.fillStyle = grd
  g.fillRect(0, 0, size, size)
  g.lineCap = 'round'
  for (let v = 0; v < 18; v++) {
    let x = r() * size
    let y = -20
    g.beginPath()
    g.moveTo(x, y)
    while (y < size + 20) {
      x += (r() - 0.5) * 60
      y += 20 + r() * 40
      g.lineTo(x, y)
    }
    g.strokeStyle = `rgba(${150 + r() * 40},${130 + r() * 30},${95 + r() * 30},${0.08 + r() * 0.18})`
    g.lineWidth = 0.6 + r() * 2.4
    g.stroke()
  }
  // tile grout lines
  g.strokeStyle = 'rgba(120,100,70,0.18)'
  g.lineWidth = 2
  g.strokeRect(0, 0, size, size)
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  t.wrapS = t.wrapT = THREE.RepeatWrapping
  t.anisotropy = 8
  cache[key] = t
  return t
}

// Vertical gradient used for the sky / garden seen through the glass.
export function skyTexture() {
  if (cache.sky) return cache.sky
  const c = document.createElement('canvas')
  c.width = 4
  c.height = 256
  const g = c.getContext('2d')
  const grd = g.createLinearGradient(0, 0, 0, 256)
  grd.addColorStop(0, '#c9d7d2')
  grd.addColorStop(0.45, '#f3e6cc')
  grd.addColorStop(0.62, '#f1cf98')
  grd.addColorStop(0.64, '#7d8f73')
  grd.addColorStop(1, '#4f6650')
  g.fillStyle = grd
  g.fillRect(0, 0, 4, 256)
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  cache.sky = t
  return t
}
