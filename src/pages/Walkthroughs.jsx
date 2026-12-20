import { lazy, Suspense, useCallback, useRef, useState } from 'react'
import { AnimatePresence, motion, useScroll, useTransform } from 'motion/react'
import { canUseWebGL, useInView, useIsMobile, usePrefersReducedMotion } from '../lib/hooks'
import { img, srcSet } from '../data/services'
import { Arrow, ConceptTag, Icon, Reveal, SplitWords } from '../components/ui'
import { Contact, NextService, scrollToContact } from '../components/layout'
import './walkthroughs.css'

const MansionScene = lazy(() => import('../three/MansionScene'))

// Plan coordinates (metres) → SVG. Room x -7..7, z -6..8.
const sx = (x) => (x + 7) * 20 + 20
const sz = (z) => (z + 6) * 20 + 20
const PATH = [
  [0, 9.5],
  [-2.6, 5.2],
  [-3.6, 1.6],
  [-1.4, -2.6],
  [2.4, -1.2],
  [5.0, -3.8],
]
const STOP_LABELS = [
  { t: 'Arrival', d: 'Double-height living room · 7 m ceiling with recessed gold cove' },
  { t: 'Lounge', d: 'Bouclé L-sofa, travertine drum tables, sage lounge chairs' },
  { t: 'Ring pendant', d: 'Brushed-brass halo light — the VISVELL ring, at home' },
  { t: 'Glazing & pool', d: 'Floor-to-ceiling bronze glazing opening to the infinity pool' },
  { t: 'Floating stair', d: 'Cantilevered travertine treads with hidden light lines' },
  { t: 'Mezzanine', d: 'The view back over the whole residence' },
]

function Plan({ dotRef, big = false }) {
  const d = 'M' + PATH.map(([x, z]) => `${sx(x)} ${sz(Math.min(z, 8))}`).join(' L')
  const line = { fill: 'none', stroke: 'var(--gold-deep)', strokeWidth: big ? 1.4 : 2 }
  const draw = big
    ? { initial: { pathLength: 0 }, animate: { pathLength: 1 }, transition: { duration: 1.6, ease: [0.22, 1, 0.36, 1] } }
    : {}
  return (
    <svg viewBox="0 0 320 320" className="plan-svg" role="img" aria-label="2D floor plan of the living room with the walkthrough route">
      {big && (
        <pattern id="grid" width="20" height="20" patternUnits="userSpaceOnUse">
          <path d="M20 0H0V20" fill="none" stroke="rgba(156,122,60,.12)" strokeWidth="1" />
        </pattern>
      )}
      {big && <rect width="320" height="320" fill="url(#grid)" />}
      {/* walls */}
      <motion.path {...draw} d={`M${sx(-7)} ${sz(-6)} H${sx(7)} V${sz(8)} M${sx(-7)} ${sz(-6)} V${sz(8)}`} {...line} strokeWidth={big ? 3 : 3} />
      {/* glazing */}
      <motion.path {...draw} d={`M${sx(-7)} ${sz(-6) - 4} H${sx(7)}`} stroke="var(--sage)" strokeWidth="2" strokeDasharray="6 4" fill="none" />
      {/* fluted wall ticks */}
      {big &&
        Array.from({ length: 28 }, (_, i) => (
          <line key={i} x1={sx(-7)} x2={sx(-7) + 4} y1={sz(-6) + i * 10} y2={sz(-6) + i * 10} stroke="var(--gold-deep)" strokeWidth=".8" />
        ))}
      {/* sofa L */}
      <motion.path {...draw} d={`M${sx(-2)} ${sz(2.05)} H${sx(2)} V${sz(3.15)} H${sx(-2)} Z M${sx(-2)} ${sz(0.4)} H${sx(-0.85)} V${sz(2.05)} H${sx(-2)} Z`} {...line} />
      {/* coffee tables */}
      <circle cx={sx(0)} cy={sz(0.9)} r={12.4} {...line} />
      <circle cx={sx(0.9)} cy={sz(0.55)} r={7.6} {...line} />
      {/* pendant ring */}
      <circle cx={sx(0)} cy={sz(0.9)} r={27} fill="none" stroke="var(--gold)" strokeWidth="1" strokeDasharray="2 3" />
      {/* stair */}
      {Array.from({ length: 13 }, (_, i) => (
        <rect key={i} x={sx(5)} y={sz(4.2 - i * 0.55) - 5.5} width={36} height={11} {...line} strokeWidth="1" />
      ))}
      <rect x={sx(4.7)} y={sz(-6)} width={48} height={70} {...line} strokeDasharray="4 3" />
      {/* tree + sculpture */}
      <circle cx={sx(3.2)} cy={sz(-4.4)} r={11} {...line} />
      <rect x={sx(-5.05)} y={sz(-4.05)} width={18} height={18} {...line} />
      {/* route */}
      <motion.path d={d} fill="none" stroke="var(--emerald)" strokeWidth="1.6" strokeDasharray="3 5" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 2, delay: big ? 0.6 : 0 }} />
      {!big && (
        <g ref={dotRef}>
          <circle r="9" fill="rgba(197,160,89,.25)" />
          <circle r="4.5" fill="var(--emerald)" stroke="var(--gold)" strokeWidth="1.5" />
        </g>
      )}
      {big && (
        <g fontFamily="Jost" fontSize="9" letterSpacing="2" fill="var(--ink-2)">
          <text x={sx(-1.2)} y={sz(4.4)}>LIVING</text>
          <text x={sx(4.9)} y={sz(5.2)}>STAIR</text>
          <text x={sx(-3)} y={sz(-6.9)}>GLAZING · POOL TERRACE</text>
          <text x={sx(4.75)} y={sz(-5.3)}>MEZZ.</text>
        </g>
      )}
    </svg>
  )
}

function WalkHero() {
  const section = useRef(null)
  const dotRef = useRef(null)
  const barRef = useRef(null)
  const [stop, setStop] = useState(0)
  const [ready, setReady] = useState(false)
  const [plan, setPlan] = useState(false)
  const mobile = useIsMobile()
  const reduced = usePrefersReducedMotion()
  const [viewRef, inView] = useInView()
  const webgl = typeof window !== 'undefined' && canUseWebGL()
  const { scrollYProgress } = useScroll({ target: section, offset: ['start start', 'end end'] })
  const introOpacity = useTransform(scrollYProgress, [0, 0.07], [1, 0])
  const introY = useTransform(scrollYProgress, [0, 0.07], [0, -40])

  const onCamera = useCallback((pos, k) => {
    if (dotRef.current) dotRef.current.setAttribute('transform', `translate(${sx(pos.x)} ${sz(Math.min(pos.z, 8))})`)
    if (barRef.current) barRef.current.style.transform = `scaleX(${k})`
    const s = Math.min(STOP_LABELS.length - 1, Math.round(k * (STOP_LABELS.length - 1)))
    setStop((p) => (p === s ? p : s))
  }, [])

  return (
    <section ref={section} className="walk" aria-label="Interactive 3D walkthrough of a concept mansion interior">
      <div ref={viewRef} className="walk-sticky">
        {webgl ? (
          <Suspense fallback={null}>
            <MansionScene section={section} active={inView} mobile={mobile} reduced={reduced} onCamera={onCamera} onReady={() => setReady(true)} />
          </Suspense>
        ) : (
          <img className="walk-fallback" src={img('villa')} srcSet={srcSet('villa')} sizes="100vw" alt="Concept villa: gold blueprint turning into a lit luxury residence" />
        )}
        <AnimatePresence>
          {!ready && webgl && (
            <motion.div className="walk-loading" exit={{ opacity: 0 }} transition={{ duration: 0.8 }}>
              <span className="eyebrow">Building the residence…</span>
            </motion.div>
          )}
        </AnimatePresence>
        <div className="walk-vignette" aria-hidden="true" />

        <motion.div className="walk-intro" style={{ opacity: introOpacity, y: introY }}>
          <div className="wrap">
            <div className="p-hero-copy">
              <span className="crumb">
                <a href="/">Home</a> / 01 3D Explorer
              </span>
              <SplitWords text="Walk through it *before it's built.*" className="display walk-title" delay={0.9} />
              <p className="lead">
                A concept residence, modelled and lit in real time. Scroll to walk the route — from the double-height living
                room to the mezzanine.
              </p>
              <div className="btn-row">
                <a className="btn btn-primary" href="#contact" onClick={scrollToContact}>
                  Plan your walkthrough <Arrow size={16} />
                </a>
              </div>
            </div>
          </div>
        </motion.div>

        <div className="walk-hud">
          <div className="hud-card" aria-live="polite">
            <div className="hud-top">
              <span className="hud-no">
                {String(stop + 1).padStart(2, '0')} / {String(STOP_LABELS.length).padStart(2, '0')}
              </span>
              <ConceptTag>Concept residence</ConceptTag>
            </div>
            <AnimatePresence mode="wait">
              <motion.div
                key={stop}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.35 }}
              >
                <div className="hud-title">{STOP_LABELS[stop].t}</div>
                <div className="hud-desc">{STOP_LABELS[stop].d}</div>
              </motion.div>
            </AnimatePresence>
            <div className="hud-bar">
              <span ref={barRef} />
            </div>
          </div>
          <div className="hud-map">
            <Plan dotRef={dotRef} />
            <button className="hud-plan-btn" onClick={() => setPlan(true)}>
              <Icon name="map" size={16} /> 2D plan
            </button>
          </div>
        </div>
        <motion.div className="walk-hint" style={{ opacity: introOpacity }} aria-hidden="true">
          <span>Scroll to walk</span>
          <motion.span className="walk-hint-line" animate={{ scaleY: [0, 1, 0], originY: [0, 0, 1] }} transition={{ duration: 2, repeat: Infinity }} />
        </motion.div>

        <AnimatePresence>
          {plan && (
            <motion.div
              className="plan-overlay"
              role="dialog"
              aria-modal="true"
              aria-label="2D floor plan"
              initial={{ clipPath: 'circle(0% at 90% 90%)' }}
              animate={{ clipPath: 'circle(150% at 90% 90%)' }}
              exit={{ clipPath: 'circle(0% at 90% 90%)' }}
              transition={{ duration: 0.8, ease: [0.65, 0, 0.35, 1] }}
            >
              <div className="plan-inner">
                <div>
                  <span className="eyebrow">2D → 3D</span>
                  <h2 className="h2" style={{ marginTop: 16 }}>
                    Every walkthrough starts as a <em>line.</em>
                  </h2>
                  <p className="lead" style={{ marginTop: 16 }}>
                    We take your architectural drawings and turn them into furnished, lit, walkable spaces — the same plan
                    you are standing in right now.
                  </p>
                  <button className="btn btn-primary" style={{ marginTop: 28 }} onClick={() => setPlan(false)} autoFocus>
                    Back to 3D <Icon name="cube" size={18} />
                  </button>
                </div>
                <div className="plan-big">
                  <Plan big />
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  )
}

const deliverables = [
  { i: 'map', t: '2D floor plans', d: 'Clean, furnished, brochure-ready plans and site layouts.' },
  { i: 'cube', t: '3D interior & exterior stills', d: 'Photoreal renders, day and dusk, for launches and hoardings.' },
  { i: 'film', t: 'Cinematic walkthrough films', d: 'Scored, graded walkthroughs from 30 seconds to full tours.' },
  { i: 'vr', t: 'VR & 360° tours', d: 'Let buyers stand inside the apartment from the sales lounge.' },
  { i: 'globe', t: 'Interactive web walkthroughs', d: 'Real-time 3D like this page, embedded in your website.' },
  { i: 'layers', t: 'Material & layout options', d: 'Switch finishes and furniture packages for every unit type.' },
]

export default function Walkthroughs() {
  return (
    <>
      <WalkHero />
      <section className="section" aria-labelledby="bp-title">
        <div className="wrap split">
          <Reveal className="split-media">
            <img src={img('villa')} srcSet={srcSet('villa')} sizes="(max-width: 860px) 100vw, 50vw" alt="Gold blueprint dissolving into a lit modern villa at dusk" loading="lazy" />
            <ConceptTag />
          </Reveal>
          <Reveal delay={0.1}>
            <span className="eyebrow">Blueprint to villa</span>
            <h2 id="bp-title" className="h2" style={{ marginTop: 18 }}>
              Sell the home <em>before</em> the foundation.
            </h2>
            <p className="lead" style={{ marginTop: 20 }}>
              Buyers don&rsquo;t fall in love with drawings. They fall in love with morning light on stone, the view from the
              stair, the glow of the pool at dusk. We make that visible from day one.
            </p>
            <ul className="ticks">
              <li>Built from your CAD, Revit or hand sketches</li>
              <li>Accurate materials, furniture and lighting</li>
              <li>Ready for brochures, hoardings, social and sales suites</li>
            </ul>
          </Reveal>
        </div>
      </section>
      <section className="section champagne" aria-labelledby="del-title">
        <div className="wrap">
          <div className="section-head">
            <Reveal>
              <span className="eyebrow">Deliverables</span>
              <h2 id="del-title" className="h2" style={{ marginTop: 18 }}>
                From one line to a <em>whole world.</em>
              </h2>
            </Reveal>
          </div>
          <div className="features">
            {deliverables.map((f, i) => (
              <Reveal key={f.t} className="feature" delay={(i % 3) * 0.06}>
                <span className="ic">
                  <Icon name={f.i} />
                </span>
                <h3 className="h3">{f.t}</h3>
                <p>{f.d}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>
      <Contact defaultService="explorer" />
      <NextService current="explorer" />
    </>
  )
}
