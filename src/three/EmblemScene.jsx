import { useMemo, useRef } from 'react'
import { Canvas, useFrame, useLoader, useThree } from '@react-three/fiber'
import { Environment, Lightformer } from '@react-three/drei'
import * as THREE from 'three'
import { rng } from '../lib/rng'

/*
  Home hero: gold pieces and a travertine medallion fly in and assemble
  into the real VISVELL emblem (ring + inner rings + chevrons + the V),
  floating in front of the sunlit arch niche of the background photo.
  Logo units: outer ring radius = 1. Coordinates traced from the owner's logo.
*/

const BAR = 0.075 // stroke width of the V
const DEPTH = 0.09 // stroke depth

// The V, as strokes from point to point (traced from public/brand/logo-emblem-gold.png)
const V_STROKES = [
  [[-0.77, 0.455], [-0.02, 0.455]], // top bar, left
  [[0.29, 0.455], [0.79, 0.455]], // top bar, right
  [[-0.735, 0.44], [-0.365, -0.115]], // left triangle, outer side
  [[-0.05, 0.44], [-0.365, -0.07]], // left triangle, inner side
  [[-0.4, 0.3], [-0.25, 0.255]], // small flag inside the triangle
  [[-0.27, 0.02], [-0.03, -0.3]], // inner left stroke
  [[-0.3, -0.24], [0.0, -0.86]], // lower left stroke to the tip
  [[0.33, 0.44], [-0.03, -0.31]], // right arm, inner stroke
  [[0.71, 0.44], [0.0, -0.86]], // right arm, outer stroke
]

// arcs: [radius, from angle, to angle] in degrees (0 = right, 90 = top)
function ringArcs() {
  const arcs = []
  // outer ring in 12 pieces so it can assemble
  for (let i = 0; i < 12; i++) arcs.push([1, i * 30, i * 30 + 30.4, 0.014])
  // two inner rings, broken at top / left / right where the chevrons sit
  for (const [r, gap] of [
    [0.9, 13],
    [0.82, 19],
  ]) {
    const cuts = [90, 180, 360]
    let from = 0
    for (const c of cuts) {
      const start = from + gap
      const end = c - gap
      const mid = (start + end) / 2
      arcs.push([r, start, mid + 0.2, 0.011])
      arcs.push([r, mid, end, 0.011])
      from = c
    }
  }
  return arcs
}

function chevrons() {
  // small chevrons pointing outwards at top, left and right
  const out = []
  for (const deg of [90, 180, 0]) {
    const a = THREE.MathUtils.degToRad(deg)
    const dir = [Math.cos(a), Math.sin(a)]
    const nrm = [-dir[1], dir[0]]
    for (const [r, len] of [
      [0.86, 0.09],
      [0.93, 0.07],
    ]) {
      const tip = [dir[0] * (r + 0.035), dir[1] * (r + 0.035)]
      for (const s of [-1, 1]) {
        const tail = [dir[0] * (r - 0.03) + nrm[0] * s * len, dir[1] * (r - 0.03) + nrm[1] * s * len]
        out.push([tail, tip])
      }
    }
    out.push({ dot: [dir[0] * 0.955, dir[1] * 0.955] })
  }
  return out
}

function stroke(p1, p2, w = BAR) {
  const dx = p2[0] - p1[0]
  const dy = p2[1] - p1[1]
  const len = Math.hypot(dx, dy)
  return { p: [(p1[0] + p2[0]) / 2, (p1[1] + p2[1]) / 2, 0], rot: [0, 0, Math.atan2(dy, dx)], len: len + w * 0.9, w }
}

function useParts(mobile) {
  return useMemo(() => {
    const r = rng(7)
    const scatter = () => {
      const a = r() * Math.PI * 2
      const d = 3.2 + r() * 2.6
      return [Math.cos(a) * d * 1.3, Math.sin(a) * d * 0.8, -1.5 - r() * 5]
    }
    const spin = () => [r() * 6 - 3, r() * 6 - 3, r() * 6 - 3]
    const parts = []
    parts.push({ kind: 'disc', start: [0, -0.2, -2], startR: [Math.PI / 2 + 0.6, -0.5, 0], p: [0, 0, -0.1], rot: [Math.PI / 2, 0, 0], delay: 0.05, dur: 1.6 })
    V_STROKES.forEach(([a, b], i) => {
      parts.push({ kind: 'bar', ...stroke(a, b), start: scatter(), startR: spin(), delay: 0.45 + i * 0.09 })
    })
    ringArcs().forEach(([rad, from, to, tube], i) => {
      parts.push({
        kind: 'arc',
        radius: rad,
        tube,
        arc: THREE.MathUtils.degToRad(to - from),
        p: [0, 0, 0],
        rot: [0, 0, THREE.MathUtils.degToRad(from)],
        start: scatter(),
        startR: spin(),
        delay: 0.25 + (i % 12) * 0.05 + (rad < 1 ? 0.35 : 0),
      })
    })
    chevrons().forEach((c, i) => {
      if (c.dot) {
        parts.push({ kind: 'dot', p: [...c.dot, 0.01], rot: [0, 0, 0], start: scatter(), startR: spin(), delay: 1.3 + i * 0.02 })
      } else {
        parts.push({ kind: 'bar', ...stroke(c[0], c[1], 0.016), thin: true, start: scatter(), startR: spin(), delay: 1.1 + i * 0.025 })
      }
    })
    // a few travertine pebbles and gold beads that stay floating around the medallion
    const sats = mobile ? 3 : 6
    for (let i = 0; i < sats; i++) {
      const a = (i / sats) * Math.PI * 2 + 0.5 + r() * 0.5
      const d = 1.32 + r() * 0.32
      parts.push({
        kind: i % 2 ? 'bead' : 'pebble',
        sat: true,
        size: i % 2 ? 0.035 + r() * 0.03 : 0.06 + r() * 0.05,
        start: scatter(),
        startR: spin(),
        p: [Math.cos(a) * d, Math.sin(a) * d * 0.9, 0.1 + r() * 0.5],
        rot: [r() * 3, r() * 3, r() * 3],
        delay: 1.2 + r() * 0.6,
        bob: r() * Math.PI * 2,
      })
    }
    return parts
  }, [mobile])
}

const ease = (x) => 1 - Math.pow(1 - x, 4)
const tmp = new THREE.Vector3()

function Part({ part, mats, reduced }) {
  const ref = useRef()
  const target = useMemo(() => new THREE.Vector3(...part.p), [part])
  const dur = part.dur || 1.5
  useFrame(({ clock }) => {
    const m = ref.current
    if (!m) return
    const t = clock.elapsedTime
    const k = reduced ? 1 : ease(Math.min(1, Math.max(0, (t - part.delay) / dur)))
    tmp.set(...part.start).lerp(target, k)
    if (part.sat && !reduced) tmp.y += Math.sin(t * 0.7 + part.bob) * 0.04 * k
    m.position.copy(tmp)
    const spinT = part.sat && !reduced ? t * 0.25 : 0
    m.rotation.set(
      THREE.MathUtils.lerp(part.startR[0], part.rot[0], k) + spinT,
      THREE.MathUtils.lerp(part.startR[1], part.rot[1], k) + spinT * 0.7,
      THREE.MathUtils.lerp(part.startR[2], part.rot[2], k),
    )
    m.scale.setScalar(part.kind === 'disc' ? Math.max(0.001, k) : 0.5 + 0.5 * k)
  })

  switch (part.kind) {
    case 'disc':
      return (
        <mesh ref={ref} material={mats.travertine} receiveShadow>
          <cylinderGeometry args={[1.12, 1.12, 0.1, 96]} />
        </mesh>
      )
    case 'bar':
      return (
        <mesh ref={ref} material={mats.gold} castShadow>
          <boxGeometry args={[part.len, part.w, part.thin ? 0.03 : DEPTH]} />
        </mesh>
      )
    case 'arc':
      return (
        <mesh ref={ref} material={mats.gold} castShadow>
          <torusGeometry args={[part.radius, part.tube, 12, 48, part.arc]} />
        </mesh>
      )
    case 'dot':
    case 'bead':
      return (
        <mesh ref={ref} material={mats.gold} castShadow>
          <sphereGeometry args={[part.kind === 'dot' ? 0.018 : part.size, 24, 24]} />
        </mesh>
      )
    default:
      return (
        <mesh ref={ref} material={mats.pebble} castShadow>
          <dodecahedronGeometry args={[part.size, 1]} />
        </mesh>
      )
  }
}

function Medallion({ layout, mobile, reduced }) {
  const group = useRef()
  const tilt = useRef()
  const parts = useParts(mobile)
  const { viewport, size } = useThree()
  const trav = useLoader(THREE.TextureLoader, '/media/travertine.jpg')
  const mats = useMemo(() => {
    trav.colorSpace = THREE.SRGBColorSpace
    trav.anisotropy = 4
    return {
      gold: new THREE.MeshStandardMaterial({ color: '#d9a04f', metalness: 1, roughness: 0.26, envMapIntensity: 1.6 }),
      travertine: new THREE.MeshStandardMaterial({ map: trav, color: '#ecd6bb', roughness: 0.85 }),
      pebble: new THREE.MeshStandardMaterial({ map: trav, color: '#f6e6d2', roughness: 0.9 }),
    }
  }, [trav])

  useFrame(({ pointer, clock }, dt) => {
    const g = tilt.current
    if (!g) return
    const t = clock.elapsedTime
    const scroll = Math.min(1.5, window.scrollY / window.innerHeight)
    const idle = reduced ? 0 : Math.sin(t * 0.4) * 0.1
    g.rotation.y = THREE.MathUtils.damp(g.rotation.y, (reduced ? 0 : pointer.x * 0.35) + idle - scroll * 0.6, 3, dt)
    g.rotation.x = THREE.MathUtils.damp(g.rotation.x, reduced ? 0 : -pointer.y * 0.18, 3, dt)
    g.position.y = THREE.MathUtils.damp(g.position.y, reduced ? 0 : Math.sin(t * 0.6) * 0.03 + scroll * 0.8, 4, dt)
  })

  // place the medallion on the point of the photo given by the layout (CSS px -> world units)
  const k = viewport.height / size.height
  const x = (layout.cx - size.width / 2) * k
  const y = -(layout.cy - size.height / 2) * k
  const s = (layout.d / 2) * k
  return (
    <group ref={group} position={[x, y, 0]} scale={s}>
      <group ref={tilt}>
        {parts.map((p, i) => (
          <Part key={i} part={p} mats={mats} reduced={reduced} />
        ))}
      </group>
    </group>
  )
}


export default function EmblemScene({ active = true, mobile = false, reduced = false, layout, onReady }) {
  return (
    <Canvas
      frameloop={active ? 'always' : 'never'}
      dpr={[1, mobile ? 1.5 : 2]}
      shadows={!mobile}
      camera={{ position: [0, 0, 10], fov: 30 }}
      gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      onCreated={() => onReady?.()}
      aria-hidden="true"
    >
      <ambientLight intensity={0.5} color="#fff1df" />
      {/* late-afternoon sun from the upper left, like the photo */}
      <directionalLight
        position={[-7, 6, 8]}
        intensity={2.4}
        color="#ffd9a3"
        castShadow={!mobile}
        shadow-mapSize={[1024, 1024]}
        shadow-bias={-0.0004}
        shadow-camera-left={-6}
        shadow-camera-right={6}
        shadow-camera-top={6}
        shadow-camera-bottom={-6}
      />
      <directionalLight position={[6, -2, 4]} intensity={0.45} color="#ffe9cf" />
      <Environment resolution={256} frames={1}>
        <Lightformer intensity={2.4} color="#fff0d8" position={[0, 5, -2]} scale={[10, 2, 1]} rotation-x={Math.PI / 2} />
        <Lightformer intensity={3.2} color="#ffd9a3" position={[-5, 2, 2]} scale={[4, 8, 1]} rotation-y={Math.PI / 2} />
        <Lightformer intensity={1.4} color="#ffe2b8" position={[5, 0, 2]} scale={[3, 6, 1]} rotation-y={-Math.PI / 2} />
        <Lightformer intensity={1.1} color="#ffdfae" position={[0, 3, 9]} scale={[14, 5, 1]} />
        <Lightformer form="ring" intensity={2.2} color="#fff6e8" position={[-3, 2, 7]} scale={2} />
        <Lightformer intensity={1} color="#e8cdb5" position={[0, -5, 0]} scale={[10, 10, 1]} rotation-x={-Math.PI / 2} />
        <Lightformer intensity={0.6} color="#1f1a17" position={[0, 0, -8]} scale={[5, 5, 1]} />
      </Environment>
      {layout && <Medallion layout={layout} mobile={mobile} reduced={reduced} />}
    </Canvas>
  )
}
