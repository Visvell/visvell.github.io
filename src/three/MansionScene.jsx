import { useLayoutEffect, useMemo, useRef } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Environment, Lightformer, MeshReflectorMaterial, RoundedBox } from '@react-three/drei'
import * as THREE from 'three'
import { marbleTexture, skyTexture, travertineTexture } from './materials'

/*
  Walkthroughs hero: a double-height luxury mansion living room, modelled
  procedurally (no downloads). Scrolling walks the camera through the space.
  Room: x -7..7, z -6 (glass wall) .. 8, ceiling at 7m.
*/

export const ROOM = { x0: -7, x1: 7, z0: -6, z1: 8, h: 7 }

export const CAMERA_PATH = [
  [0, 1.7, 9.5],
  [-2.6, 1.6, 5.2],
  [-3.6, 1.5, 1.6],
  [-1.4, 1.5, -2.6],
  [2.4, 2.5, -1.2],
  [5.0, 5.0, -3.8],
]
const LOOK_PATH = [
  [0, 1.7, 0],
  [-0.8, 1.5, 0],
  [0, 3.6, 0.9],
  [2, 1.1, -9],
  [6, 3.8, -3.5],
  [-1, 1.2, 2.5],
]
export const STOPS = [0, 0.2, 0.4, 0.6, 0.8, 1]

const posCurve = new THREE.CatmullRomCurve3(CAMERA_PATH.map((p) => new THREE.Vector3(...p)), false, 'centripetal')
const lookCurve = new THREE.CatmullRomCurve3(LOOK_PATH.map((p) => new THREE.Vector3(...p)), false, 'centripetal')

const C = {
  bronze: '#3b3024',
  boucle: '#efe8db',
  champagne: '#dccdb0',
  sage: '#9fb0a6',
  leaf: '#5d7a5f',
  gold: '#d4ae68',
}

function useMats(mobile) {
  return useMemo(() => {
    const trav = travertineTexture(512, 5)
    const travWall = trav.clone()
    travWall.repeat.set(1, 3)
    travWall.needsUpdate = true
    return {
      trav: new THREE.MeshStandardMaterial({ map: trav, roughness: 0.75, color: '#f7f0e3' }),
      travWall: new THREE.MeshStandardMaterial({ map: travWall, roughness: 0.85, color: '#f3ead9' }),
      plaster: new THREE.MeshStandardMaterial({ color: '#f5f1e9', roughness: 0.95 }),
      ceiling: new THREE.MeshStandardMaterial({ color: '#f3ede2', roughness: 1, emissive: '#d9ccb4', emissiveIntensity: 0.55 }),
      boucle: new THREE.MeshStandardMaterial({ color: C.boucle, roughness: 1 }),
      cushion: new THREE.MeshStandardMaterial({ color: C.champagne, roughness: 1 }),
      sageFabric: new THREE.MeshStandardMaterial({ color: C.sage, roughness: 1 }),
      bronze: new THREE.MeshStandardMaterial({ color: C.bronze, metalness: 0.8, roughness: 0.35 }),
      gold: new THREE.MeshStandardMaterial({ color: C.gold, metalness: 1, roughness: 0.22 }),
      goldGlow: new THREE.MeshStandardMaterial({ color: '#ffd98f', emissive: '#ffc766', emissiveIntensity: mobile ? 2.2 : 3, toneMapped: false }),
      glass: new THREE.MeshPhysicalMaterial({ color: '#e6efec', transparent: true, opacity: 0.12, roughness: 0.05, metalness: 0, depthWrite: false }),
      leaf: new THREE.MeshStandardMaterial({ color: C.leaf, roughness: 0.9 }),
      treeFar: new THREE.MeshStandardMaterial({ color: '#7f957a', roughness: 1, flatShading: true }),
      water: new THREE.MeshStandardMaterial({ color: '#79a39b', metalness: 0.4, roughness: 0.08 }),
      rug: new THREE.MeshStandardMaterial({ color: '#d8c9ac', roughness: 1 }),
      wood: new THREE.MeshStandardMaterial({ color: '#6b4f36', roughness: 0.6 }),
      sky: new THREE.MeshBasicMaterial({ map: skyTexture(), fog: false, toneMapped: false }),
    }
  }, [mobile])
}

function Floor({ mobile }) {
  const map = useMemo(() => {
    const t = marbleTexture(1024, 21).clone()
    t.repeat.set(10, 10)
    t.needsUpdate = true
    return t
  }, [])
  return (
    <mesh rotation-x={-Math.PI / 2} position={[0, 0, 1]} receiveShadow>
      <planeGeometry args={[20, 20]} />
      {mobile ? (
        <meshStandardMaterial map={map} roughness={0.35} color="#f3ede2" />
      ) : (
        <MeshReflectorMaterial
          map={map}
          color="#f3ede2"
          blur={[400, 120]}
          resolution={768}
          mixBlur={1}
          mixStrength={0.55}
          mirror={0.6}
          roughness={0.45}
          depthScale={0.6}
          minDepthThreshold={0.3}
          maxDepthThreshold={1.2}
          metalness={0.05}
        />
      )}
    </mesh>
  )
}

function GlassWall({ m }) {
  const mullions = []
  for (let x = ROOM.x0; x <= ROOM.x1; x += 2) mullions.push(x)
  return (
    <group position={[0, 0, ROOM.z0]}>
      {mullions.map((x) => (
        <mesh key={x} position={[x, ROOM.h / 2, 0]} material={m.bronze} castShadow>
          <boxGeometry args={[0.09, ROOM.h, 0.14]} />
        </mesh>
      ))}
      <mesh position={[0, 3.6, 0]} material={m.bronze} castShadow>
        <boxGeometry args={[14, 0.09, 0.14]} />
      </mesh>
      <mesh position={[0, ROOM.h / 2, 0]} material={m.glass}>
        <planeGeometry args={[14, ROOM.h]} />
      </mesh>
    </group>
  )
}

function Outside({ m, mobile }) {
  const trees = useMemo(() => {
    const out = []
    for (let i = 0; i < (mobile ? 10 : 18); i++) {
      const x = -22 + i * 2.6 + Math.sin(i * 7.1) * 1.2
      out.push({ x, z: -22 - (i % 3) * 3, s: 2.2 + ((i * 37) % 10) / 6 })
    }
    return out
  }, [mobile])
  return (
    <group>
      <mesh position={[0, 8, -40]} material={m.sky}>
        <planeGeometry args={[140, 50]} />
      </mesh>
      {/* terrace + infinity pool */}
      <mesh rotation-x={-Math.PI / 2} position={[0, -0.02, -14]} material={m.trav} receiveShadow>
        <planeGeometry args={[40, 16]} />
      </mesh>
      <mesh rotation-x={-Math.PI / 2} position={[0, 0.01, -13]} material={m.water}>
        <planeGeometry args={[12, 5]} />
      </mesh>
      <mesh position={[0, 0.05, -10.4]} material={m.goldGlow}>
        <boxGeometry args={[12, 0.03, 0.03]} />
      </mesh>
      {trees.map((t, i) => (
        <group key={i} position={[t.x, 0, t.z]}>
          <mesh position={[0, t.s * 0.6, 0]} material={m.wood}>
            <cylinderGeometry args={[0.12, 0.18, t.s * 1.2, 8]} />
          </mesh>
          <mesh position={[0, t.s * 1.5, 0]} material={m.treeFar}>
            <icosahedronGeometry args={[t.s * 0.7, 1]} />
          </mesh>
          <mesh position={[t.s * 0.45, t.s * 1.25, 0.3]} material={m.treeFar}>
            <icosahedronGeometry args={[t.s * 0.45, 1]} />
          </mesh>
          <mesh position={[-t.s * 0.4, t.s * 1.9, -0.2]} material={m.treeFar}>
            <icosahedronGeometry args={[t.s * 0.42, 1]} />
          </mesh>
        </group>
      ))}
    </group>
  )
}

function FlutedWall({ m, mobile }) {
  const ref = useRef()
  const count = mobile ? 40 : 58
  useLayoutEffect(() => {
    const o = new THREE.Object3D()
    for (let i = 0; i < count; i++) {
      o.position.set(ROOM.x0, ROOM.h / 2, ROOM.z0 + 0.15 + i * (14 / count))
      o.updateMatrix()
      ref.current.setMatrixAt(i, o.matrix)
    }
    ref.current.instanceMatrix.needsUpdate = true
  }, [count])
  return (
    <group>
      <mesh position={[ROOM.x0 - 0.12, ROOM.h / 2, 1]} material={m.travWall} receiveShadow>
        <boxGeometry args={[0.1, ROOM.h, 14]} />
      </mesh>
      <instancedMesh ref={ref} args={[undefined, undefined, count]} material={m.travWall} castShadow receiveShadow>
        <cylinderGeometry args={[0.09, 0.09, ROOM.h, 10, 1, false, 0, Math.PI]} />
      </instancedMesh>
    </group>
  )
}

function Ceiling({ m }) {
  const y = ROOM.h
  const strip = (args, pos) => (
    <mesh position={pos} material={m.goldGlow}>
      <boxGeometry args={args} />
    </mesh>
  )
  return (
    <group>
      <mesh rotation-x={Math.PI / 2} position={[0, y, 1]} material={m.ceiling}>
        <planeGeometry args={[14.4, 14.4]} />
      </mesh>
      {/* recessed gold cove */}
      {strip([10, 0.04, 0.04], [0, y - 0.05, -3.5])}
      {strip([10, 0.04, 0.04], [0, y - 0.05, 5.5])}
      {strip([0.04, 0.04, 9], [-5, y - 0.05, 1])}
      {strip([0.04, 0.04, 9], [5, y - 0.05, 1])}
      <mesh position={[ROOM.x1 + 0.1, y / 2, 1]} material={m.plaster} receiveShadow>
        <boxGeometry args={[0.1, y, 14]} />
      </mesh>
    </group>
  )
}

function Sofa({ m }) {
  return (
    <group position={[0, 0, 2.6]}>
      <RoundedBox args={[4, 0.42, 1.1]} radius={0.12} position={[0, 0.25, 0]} material={m.boucle} castShadow receiveShadow />
      <RoundedBox args={[4, 0.55, 0.3]} radius={0.12} position={[0, 0.62, 0.42]} material={m.boucle} castShadow />
      <RoundedBox args={[1.15, 0.42, 2.2]} radius={0.12} position={[-1.43, 0.25, -1.1]} material={m.boucle} castShadow receiveShadow />
      <RoundedBox args={[0.3, 0.55, 2.2]} radius={0.12} position={[-1.86, 0.62, -0.9]} material={m.boucle} castShadow />
      {[
        [-0.9, m.cushion],
        [0.2, m.sageFabric],
        [1.3, m.cushion],
      ].map(([x, mat], i) => (
        <RoundedBox key={i} args={[0.6, 0.5, 0.16]} radius={0.07} position={[x, 0.68, 0.22]} rotation-x={-0.15} material={mat} castShadow />
      ))}
      <mesh position={[0, 0.02, 0]} material={m.bronze}>
        <boxGeometry args={[3.9, 0.04, 1]} />
      </mesh>
    </group>
  )
}

function LoungeChair({ m, position, rotation }) {
  return (
    <group position={position} rotation-y={rotation}>
      <RoundedBox args={[0.95, 0.38, 0.9]} radius={0.16} position={[0, 0.3, 0]} material={m.sageFabric} castShadow />
      <RoundedBox args={[0.95, 0.6, 0.22]} radius={0.1} position={[0, 0.65, 0.38]} rotation-x={-0.2} material={m.sageFabric} castShadow />
      <mesh position={[0, 0.06, 0]} material={m.gold}>
        <torusGeometry args={[0.42, 0.02, 8, 40]} />
      </mesh>
    </group>
  )
}

function CoffeeTables({ m }) {
  return (
    <group position={[0, 0, 0.9]}>
      <mesh position={[0, 0.2, 0]} material={m.trav} castShadow receiveShadow>
        <cylinderGeometry args={[0.62, 0.62, 0.4, 64]} />
      </mesh>
      <mesh position={[0.9, 0.15, -0.35]} material={m.trav} castShadow>
        <cylinderGeometry args={[0.38, 0.38, 0.3, 48]} />
      </mesh>
      <mesh position={[0.1, 0.44, 0.05]} material={m.gold} castShadow>
        <sphereGeometry args={[0.16, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2]} />
      </mesh>
      <mesh position={[-0.25, 0.46, -0.15]} material={m.plaster} castShadow>
        <sphereGeometry args={[0.07, 24, 24]} />
      </mesh>
    </group>
  )
}

function RingPendant({ m }) {
  const ref = useRef()
  useFrame(({ clock }) => {
    if (ref.current) ref.current.rotation.y = Math.sin(clock.elapsedTime * 0.25) * 0.08
  })
  return (
    <group ref={ref} position={[0, 0, 0.9]}>
      <mesh position={[0, 4.1, 0]} rotation-x={Math.PI / 2} material={m.goldGlow}>
        <torusGeometry args={[1.35, 0.035, 16, 128]} />
      </mesh>
      <mesh position={[0, 4.55, 0]} rotation-x={Math.PI / 2} material={m.gold}>
        <torusGeometry args={[0.85, 0.025, 16, 96]} />
      </mesh>
      {[0, 1, 2].map((i) => {
        const a = (i / 3) * Math.PI * 2
        return (
          <mesh key={i} position={[Math.cos(a) * 1.35, 5.55, Math.sin(a) * 1.35]} material={m.bronze}>
            <cylinderGeometry args={[0.006, 0.006, 2.9, 4]} />
          </mesh>
        )
      })}
      <pointLight position={[0, 3.9, 0]} intensity={8} distance={9} decay={2} color="#ffcf85" />
    </group>
  )
}

function Stair({ m }) {
  const steps = []
  const n = 13
  for (let i = 0; i < n; i++) {
    steps.push({ y: 0.28 * (i + 1), z: 4.2 - i * 0.55 })
  }
  return (
    <group position={[5.9, 0, 0]}>
      {steps.map((s, i) => (
        <group key={i} position={[0, s.y, s.z]}>
          <mesh material={m.trav} castShadow receiveShadow>
            <boxGeometry args={[1.8, 0.12, 0.56]} />
          </mesh>
          <mesh position={[0, -0.07, 0]} material={m.goldGlow}>
            <boxGeometry args={[1.7, 0.012, 0.012]} />
          </mesh>
        </group>
      ))}
      {/* mezzanine */}
      <mesh position={[0, 3.6, -4.3]} material={m.plaster} castShadow receiveShadow>
        <boxGeometry args={[2.4, 0.25, 3.5]} />
      </mesh>
      <mesh position={[-1.2, 3.47, -4.3]} material={m.goldGlow}>
        <boxGeometry args={[0.02, 0.02, 3.5]} />
      </mesh>
      <mesh position={[-1.2, 4.1, -4.3]} rotation-y={Math.PI / 2} material={m.glass}>
        <planeGeometry args={[3.5, 0.9]} />
      </mesh>
    </group>
  )
}

function Decor({ m }) {
  return (
    <group>
      {/* sculpture on plinth: the VISVELL ring, echoing the emblem */}
      <group position={[-4.6, 0, -3.6]}>
        <mesh position={[0, 0.5, 0]} material={m.trav} castShadow receiveShadow>
          <boxGeometry args={[0.9, 1, 0.9]} />
        </mesh>
        <mesh position={[0, 1.65, 0]} material={m.gold} castShadow>
          <torusGeometry args={[0.55, 0.07, 24, 96]} />
        </mesh>
        <mesh position={[0, 1.22, 0]} material={m.plaster} castShadow>
          <sphereGeometry args={[0.2, 32, 32]} />
        </mesh>
      </group>
      {/* olive tree */}
      <group position={[3.2, 0, -4.4]}>
        <mesh position={[0, 0.4, 0]} material={m.plaster} castShadow>
          <cylinderGeometry args={[0.55, 0.42, 0.8, 48]} />
        </mesh>
        <mesh position={[0, 1.5, 0]} rotation-z={0.08} material={m.wood} castShadow>
          <cylinderGeometry args={[0.06, 0.1, 1.6, 8]} />
        </mesh>
        {[
          [0, 2.6, 0, 0.75],
          [0.45, 2.3, 0.2, 0.5],
          [-0.4, 2.35, -0.1, 0.55],
          [0.1, 2.95, -0.25, 0.5],
        ].map(([x, y, z, r], i) => (
          <mesh key={i} position={[x, y, z]} material={m.leaf} castShadow>
            <icosahedronGeometry args={[r, 1]} />
          </mesh>
        ))}
      </group>
      {/* rug */}
      <RoundedBox args={[6.2, 0.025, 4.6]} radius={0.01} position={[0, 0.013, 1.5]} material={m.rug} receiveShadow />
      {/* low console on fluted wall */}
      <mesh position={[-6.45, 0.35, 1.5]} material={m.trav} castShadow receiveShadow>
        <boxGeometry args={[0.8, 0.7, 3.4]} />
      </mesh>
      <mesh position={[-6.5, 0.85, 2.3]} material={m.gold} castShadow>
        <cylinderGeometry args={[0.12, 0.18, 0.3, 32]} />
      </mesh>
    </group>
  )
}

function Rig({ section, reduced, onCamera }) {
  const { camera } = useThree()
  const u = useRef(0)
  const pos = useMemo(() => new THREE.Vector3(), [])
  const look = useMemo(() => new THREE.Vector3(), [])
  const lookSmooth = useRef(new THREE.Vector3(...LOOK_PATH[0]))

  useFrame(({ pointer }, dt) => {
    const el = section.current
    let target = 0
    if (el) {
      const r = el.getBoundingClientRect()
      const total = r.height - window.innerHeight
      target = THREE.MathUtils.clamp(-r.top / Math.max(1, total), 0, 1)
    }
    if (reduced) {
      // jump between fixed viewpoints instead of gliding
      target = STOPS.reduce((a, b) => (Math.abs(b - target) < Math.abs(a - target) ? b : a))
      u.current = target
    } else {
      u.current = THREE.MathUtils.damp(u.current, target, 2.6, dt)
    }
    const k = u.current
    posCurve.getPoint(k, pos)
    lookCurve.getPoint(k, look)
    if (!reduced) {
      pos.x += pointer.x * 0.25
      pos.y += pointer.y * 0.12
    }
    camera.position.copy(pos)
    lookSmooth.current.lerp(look, reduced ? 1 : Math.min(1, dt * 4))
    camera.lookAt(lookSmooth.current)
    onCamera?.(pos, k)
  })
  return null
}

export default function MansionScene({ section, active = true, mobile = false, reduced = false, onCamera, onReady }) {
  const m = useMats(mobile)
  return (
    <Canvas
      shadows
      frameloop={active ? 'always' : 'never'}
      dpr={[1, mobile ? 1.25 : 1.75]}
      camera={{ position: CAMERA_PATH[0], fov: mobile ? 62 : 50, near: 0.1, far: 120 }}
      gl={{ antialias: true, powerPreference: 'high-performance' }}
      onCreated={({ gl }) => {
        gl.toneMappingExposure = 1.05
        onReady?.()
      }}
      aria-hidden="true"
    >
      <color attach="background" args={['#efe6d6']} />
      <fog attach="fog" args={['#efe4d1', 14, 46]} />
      <hemisphereLight args={['#fff6e6', '#c9b48e', 0.75]} />
      <directionalLight
        position={[-9, 13, -16]}
        intensity={3.2}
        color="#ffe2b5"
        castShadow
        shadow-mapSize={mobile ? [1024, 1024] : [2048, 2048]}
        shadow-camera-left={-12}
        shadow-camera-right={12}
        shadow-camera-top={12}
        shadow-camera-bottom={-12}
        shadow-camera-far={50}
        shadow-bias={-0.0004}
        shadow-normalBias={0.03}
      />
      <Environment resolution={256} frames={1}>
        <Lightformer intensity={2.5} color="#fff1d8" position={[0, 6, -8]} scale={[14, 7, 1]} />
        <Lightformer intensity={1.2} position={[0, 8, 0]} rotation-x={Math.PI / 2} scale={[12, 12, 1]} />
        <Lightformer intensity={0.8} color="#ffd38a" position={[6, 3, 4]} rotation-y={-Math.PI / 2} scale={[6, 4, 1]} />
      </Environment>

      <Floor mobile={mobile} />
      <GlassWall m={m} />
      <Outside m={m} mobile={mobile} />
      <FlutedWall m={m} mobile={mobile} />
      <Ceiling m={m} />
      <Sofa m={m} />
      <LoungeChair m={m} position={[2.7, 0, 0.6]} rotation={-1.05} />
      <LoungeChair m={m} position={[-2.9, 0, -1.3]} rotation={0.6} />
      <CoffeeTables m={m} />
      <RingPendant m={m} />
      <Stair m={m} />
      <Decor m={m} />
      <Rig section={section} reduced={reduced} onCamera={onCamera} />
    </Canvas>
  )
}

