import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { motion, useScroll, useSpring } from 'motion/react'
import { industries, services } from '../data/services'
import { site } from '../data/site'
import { useIdleReady, usePrefersReducedMotion } from '../lib/hooks'
import { portalLayout } from '../lib/portal'
import { Arrow, Emblem, Reveal, SplitWords } from '../components/ui'
import { Contact } from '../components/layout'
import { faqs } from '../data/faq'
import './home.css'

const worldSrcSet = (n) => `/media/${n}-700.webp 700w, /media/${n}-1200.webp 1200w, /media/${n}-2000.webp 2000w`
const portalSrcSet = '/media/portal-900.webp 900w, /media/portal-1600.webp 1600w, /media/portal-2400.webp 2400w'

// Scroll timeline of the portal section (0 -> 1)
const ZOOM_END = 0.27 // camera has flown up to the ring
const ENTER_END = 0.36 // the ring has swallowed the screen: we are inside the first world
const WORLD_SPAN = (1 - ENTER_END) / services.length
const worldStart = (i) => ENTER_END + i * WORLD_SPAN - (i === 0 ? 0.06 : 0)

const clamp01 = (x) => Math.min(1, Math.max(0, x))
const range = (p, a, b) => clamp01((p - a) / (b - a))
const ease = (t) => 1 - Math.pow(1 - t, 3)
const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)

function HeroCopy({ onSeeWork }) {
  return (
    <div className="portal-copy">
      <div className="wrap">
        <motion.p className="tagline" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.15, duration: 0.8 }}>
          <span aria-hidden="true">—</span> {site.tagline} <span aria-hidden="true">—</span>
        </motion.p>
        <SplitWords id="hero-title" text="Your vision, *Visualized* *in* *Perfection.*" className="display hero-h1" delay={0.2} />
        <motion.p
          className="lead"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5, duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
        >
          Let audiences experience your space before it exists. We craft hyper-realistic digital environments, CGI films,
          and interactive platforms for the world&rsquo;s finest brands.
        </motion.p>
        <motion.div className="btn-row" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.7, duration: 0.8 }}>
          <a className="btn btn-primary" href="#work" onClick={onSeeWork}>
            See the Work <Arrow size={16} />
          </a>
        </motion.div>
      </div>
    </div>
  )
}

function WorldCaption({ s, i, innerRef }) {
  return (
    <div className="world-cap" ref={innerRef} aria-hidden={false}>
      <div className="world-cap-top">
        <Emblem size={38} tone="gold" title="VISVELL" />
        <span className="world-no">
          {s.no} <span>/ 05</span>
        </span>
      </div>
      <h3 className="world-name">{s.name}</h3>
      <p className="world-line">{s.line}</p>
      <a className="world-link" href={s.path}>
        Enter {s.name} <Arrow size={15} />
      </a>
      <span className="sr-only">Visual {i + 1} of 5</span>
    </div>
  )
}

// The founder's sketch: man walking to the travertine ring; on scroll the camera flies into the circle
// and the five fields appear one after another, each with the VISVELL mark.
function PortalHero() {
  const section = useRef(null)
  const scene = useRef(null)
  const glow = useRef(null)
  const windowRef = useRef(null)
  const copy = useRef(null)
  const cue = useRef(null)
  const worldRefs = useRef([])
  const imgRefs = useRef([])
  const capRefs = useRef([])
  const [layout, setLayout] = useState(() => portalLayout(window.innerWidth, window.innerHeight))
  const [active, setActive] = useState(-1)
  // first world loads with the page; the other four once the phone is idle (faster first screen)
  const later = useIdleReady(400)

  const { scrollYProgress } = useScroll({ target: section, offset: ['start start', 'end end'] })
  const p = useSpring(scrollYProgress, { stiffness: 140, damping: 30, mass: 0.35, restDelta: 0.0005 })

  useLayoutEffect(() => {
    let raf
    const on = () => {
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(() => setLayout(portalLayout(window.innerWidth, window.innerHeight)))
    }
    window.addEventListener('resize', on)
    return () => {
      window.removeEventListener('resize', on)
      cancelAnimationFrame(raf)
    }
  }, [])

  useEffect(() => {
    const L = layout
    const diag = Math.hypot(L.W, L.H)
    const s1 = (Math.min(L.W, L.H) * (L.phone ? 0.47 : 0.46)) / L.r0 // ring fills most of the screen
    const s2 = (diag / L.r0) * 1.08 // ring is past the screen edges
    let lastActive = -2

    const apply = (v) => {
      // 1) camera flight towards the ring
      const k = easeInOut(range(v, 0.02, ZOOM_END))
      const k2 = ease(range(v, ZOOM_END, ENTER_END))
      const s = 1 + (s1 - 1) * k + (s2 - s1) * k2 * k2
      const tx = (L.W / 2 - L.cx) * Math.max(k, k2)
      const ty = (L.H / 2 - L.cy) * Math.max(k, k2)
      if (scene.current) scene.current.style.transform = `translate3d(${tx}px, ${ty}px, 0) scale(${s})`

      // 2) the window inside the ring: the first world appears, then swallows the screen
      const X = L.cx + tx
      const Y = L.cy + ty
      const R = L.r0 * s * 0.975
      if (windowRef.current) {
        windowRef.current.style.clipPath = `circle(${R.toFixed(1)}px at ${X.toFixed(1)}px ${Y.toFixed(1)}px)`
        windowRef.current.style.opacity = String(ease(range(v, 0.06, 0.22)))
      }
      if (glow.current) {
        glow.current.style.transform = `translate3d(${X - L.r0}px, ${Y - L.r0}px, 0) scale(${s})`
        glow.current.style.opacity = String(ease(range(v, 0.04, 0.2)) * (1 - range(v, ZOOM_END, ENTER_END)))
      }
      if (copy.current) {
        const c = range(v, 0.015, 0.1)
        copy.current.style.opacity = String(1 - c)
        copy.current.style.transform = `translate3d(0, ${-c * 60}px, 0)`
        copy.current.style.visibility = c >= 1 ? 'hidden' : 'visible'
      }
      if (cue.current) cue.current.style.opacity = String(1 - range(v, 0.0, 0.04))

      // 3) the five worlds, each wiping in through a growing circle
      let current = -1
      services.forEach((_, i) => {
        const t0 = worldStart(i)
        const el = worldRefs.current[i]
        const im = imgRefs.current[i]
        const cap = capRefs.current[i]
        if (i > 0 && el) {
          const w = easeInOut(range(v, t0 - 0.045, t0 + 0.005))
          el.style.clipPath = w >= 1 ? 'none' : `circle(${(w * diag * 0.62).toFixed(1)}px at 50% 50%)`
          el.style.visibility = w <= 0 ? 'hidden' : 'visible'
        }
        if (im) {
          const local = range(v, t0 - 0.05, t0 + WORLD_SPAN)
          im.style.transform = `scale(${1.14 - 0.14 * local})`
        }
        if (cap) {
          const isLast = i === services.length - 1
          const inA = range(v, t0 + 0.004, t0 + 0.03)
          const next = isLast ? 0 : worldStart(i + 1)
          const out = isLast ? 0 : range(v, next - 0.04, next - 0.022)
          const o = inA * (1 - out)
          cap.style.opacity = String(o)
          cap.style.transform = `translate3d(0, ${(1 - inA) * 24 - out * 16}px, 0)`
          cap.style.pointerEvents = o > 0.5 ? 'auto' : 'none'
          cap.style.visibility = o <= 0.01 ? 'hidden' : 'visible'
        }
        // the rail shows which world you are in for the whole stretch, not only while a caption is fully shown
        if (v >= t0 - 0.02) current = i
      })
      if (v < worldStart(0)) current = -1
      if (current !== lastActive) {
        lastActive = current
        setActive(current)
      }
    }
    apply(p.get())
    return p.on('change', apply)
  }, [layout, p])

  const scrollToWorld = (i) => {
    const el = section.current
    if (!el) return
    const top = el.getBoundingClientRect().top + window.scrollY
    const total = el.offsetHeight - window.innerHeight
    window.scrollTo({ top: top + total * (worldStart(i) + 0.035), behavior: 'smooth' })
  }

  const L = layout
  return (
    <section ref={section} className={`portal ${L.phone ? 'is-phone' : ''}`} aria-labelledby="hero-title" id="work">
      <div className="portal-stage">
        <div
          ref={scene}
          className="portal-scene"
          style={{ width: L.iw, height: L.ih, left: -L.offX, top: -L.offY, transformOrigin: `${L.ox}px ${L.oy}px` }}
        >
          <img
            src="/media/portal-1600.webp"
            srcSet={portalSrcSet}
            sizes={L.phone ? '150vw' : '140vw'}
            alt="A man in a dark coat walks across floating travertine stones towards a giant glowing stone portal in the clouds"
            fetchPriority="high"
            draggable="false"
          />
        </div>
        <div className="portal-wash" aria-hidden="true" />
        <div ref={glow} className="portal-glow" style={{ width: L.r0 * 2, height: L.r0 * 2 }} aria-hidden="true" />

        {/* inside the ring: the five worlds */}
        <div ref={windowRef} className="portal-window" style={{ opacity: 0 }}>
          {services.map((s, i) => (
            <figure key={s.id} ref={(el) => (worldRefs.current[i] = el)} className="world" style={i ? { visibility: 'hidden' } : undefined}>
              <img
                ref={(el) => (imgRefs.current[i] = el)}
                src={later ? `/media/${s.world}-1200.webp` : undefined}
                srcSet={later ? worldSrcSet(s.world) : undefined}
                sizes="100vw"
                alt={s.alt}
                loading={i === 0 ? 'eager' : 'lazy'}
                decoding="async"
                draggable="false"
              />
            </figure>
          ))}
          <div className="world-shade" aria-hidden="true" />
          {services.map((s, i) => (
            <WorldCaption key={s.id} s={s} i={i} innerRef={(el) => (capRefs.current[i] = el)} />
          ))}
        </div>

        <div ref={copy} className="portal-copy-wrap">
          <HeroCopy
            onSeeWork={(e) => {
              e.preventDefault()
              scrollToWorld(0)
            }}
          />
        </div>

        <div ref={cue} className="scroll-cue" aria-hidden="true">
          <span>Scroll to step inside</span>
          <i />
        </div>

        <nav className="world-rail" aria-label="The five fields" style={{ opacity: active >= 0 ? 1 : 0, pointerEvents: active >= 0 ? 'auto' : 'none' }}>
          {services.map((s, i) => (
            <button key={s.id} className={i === active ? 'on' : ''} onClick={() => scrollToWorld(i)} aria-current={i === active ? 'step' : undefined}>
              <span className="rail-no">{s.no}</span>
              <span className="rail-name">{s.name}</span>
            </button>
          ))}
        </nav>
      </div>
    </section>
  )
}

// Same story without motion: for "reduce motion" users.
function StaticHero() {
  return (
    <>
      <section className="portal portal-static" aria-labelledby="hero-title">
        <img className="static-bg" src="/media/portal-1600.webp" srcSet={portalSrcSet} sizes="100vw" alt="" fetchPriority="high" />
        <div className="portal-wash" aria-hidden="true" />
        <HeroCopy
          onSeeWork={(e) => {
            e.preventDefault()
            document.getElementById('work')?.scrollIntoView()
          }}
        />
      </section>
      <section id="work" className="section worlds-grid" aria-label="The five fields">
        <div className="wrap">
          {services.map((s) => (
            <a key={s.id} href={s.path} className="wg-item">
              <img src={`/media/${s.world}-1200.webp`} srcSet={worldSrcSet(s.world)} sizes="(max-width: 860px) 100vw, 50vw" alt={s.alt} loading="lazy" />
              <div className="wg-cap">
                <Emblem size={32} tone="gold" />
                <span className="world-no">{s.no} / 05</span>
                <h3 className="h3">{s.name}</h3>
                <p className="muted">{s.line}</p>
              </div>
            </a>
          ))}
        </div>
      </section>
    </>
  )
}

function Manifesto() {
  return (
    <section className="section tight manifesto" aria-label="Our belief">
      <div className="wrap" style={{ maxWidth: 1100 }}>
        <Reveal>
          <p className="h2" style={{ textAlign: 'center', lineHeight: 1.15 }}>
            Nobody falls for square feet or millilitres. They fall for the <em className="shine">first glance.</em> We design
            that glance, long before the world exists.
          </p>
        </Reveal>
      </div>
    </section>
  )
}

function Marquee() {
  const list = [...industries, ...industries]
  return (
    <div className="marquee">
      <p className="sr-only">Industries we work with: {industries.join(', ')}</p>
      <div className="marquee-track" aria-hidden="true">
        {list.map((t, i) => (
          <span key={i}>{t}</span>
        ))}
      </div>
    </div>
  )
}

const steps = [
  { t: 'Listen', d: 'You share the dream, the plans, the mood. We agree on the feeling before a single polygon exists.' },
  { t: 'Imagine', d: 'Spaces, products and materials are sculpted, lit and art-directed like a film set.' },
  { t: 'Render', d: 'Stills, walkthroughs, films and platforms are crafted, graded and refined until they glow.' },
  { t: 'Reveal', d: 'Delivered in every format you need, from a phone screen to a sales-gallery wall.' },
]

function Process() {
  return (
    <section className="section" aria-labelledby="proc-title">
      <div className="wrap">
        <div className="section-head">
          <Reveal>
            <span className="eyebrow">How a world is made</span>
            <h2 id="proc-title" className="h2" style={{ marginTop: 18 }}>
              From a whisper of an idea to <em>a world you can walk.</em>
            </h2>
          </Reveal>
        </div>
        <ol className="steps">
          {steps.map((s, i) => (
            <Reveal key={s.t} as="li" className="step" delay={i * 0.08}>
              <span className="n">0{i + 1}</span>
              <h3 className="h3">{s.t}</h3>
              <p>{s.d}</p>
            </Reveal>
          ))}
        </ol>
      </div>
    </section>
  )
}

function Faq() {
  return (
    <section className="section paper" aria-labelledby="faq-title">
      <div className="wrap faq-wrap">
        <Reveal>
          <span className="eyebrow">Questions</span>
          <h2 id="faq-title" className="h2" style={{ marginTop: 18 }}>
            Good to <em>know.</em>
          </h2>
        </Reveal>
        <div className="faq">
          {faqs.map((f) => (
            <details key={f.q}>
              <summary>
                <span>{f.q}</span>
                <i aria-hidden="true" />
              </summary>
              <p>{f.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  )
}

function Founder() {
  return (
    <section className="founder" aria-labelledby="founder-title">
      <div className="wrap founder-grid">
        <Reveal className="founder-photo">
          <div className="founder-halo" aria-hidden="true" />
          <img src="/media/founder-1200.webp" srcSet="/media/founder-700.webp 700w, /media/founder-1200.webp 1200w" sizes="(max-width: 860px) 90vw, 45vw" alt="Ritik Mehra, founder of VISVELL, in profile" width="648" height="648" loading="lazy" />
        </Reveal>
        <Reveal className="founder-text" delay={0.1}>
          <span className="eyebrow">The founder</span>
          <h2 id="founder-title" className="h2">
            Every world starts with <em className="shine">one vision.</em>
          </h2>
          <p className="lead">
            VISVELL was started to give great ideas a way to be seen, walked through and felt before they exist, with the
            care of a film studio and the precision of an architect.
          </p>
          <div className="founder-sign">
            <Emblem size={44} tone="gold" title="" />
            <div>
              <strong>{site.founder.name}</strong>
              <span>{site.founder.role}</span>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  )
}

export default function Home() {
  const reduced = usePrefersReducedMotion()
  // Everything below the hero is drawn a moment later, when the phone is idle, so the first screen appears faster.
  // (Direct links to a section such as /#contact draw it straight away.)
  // One section per idle moment, so the phone never freezes while they are drawn.
  const sections = [Manifesto, Marquee, Process, Faq, Contact, Founder]
  const [shown, setShown] = useState(() => (window.location.hash ? sections.length : 0))
  useEffect(() => {
    if (shown >= sections.length) return
    const ric = window.requestIdleCallback || ((cb) => setTimeout(cb, 120))
    const cic = window.cancelIdleCallback || clearTimeout
    const id = ric(() => setShown((n) => n + 1), { timeout: 900 })
    return () => cic(id)
  }, [shown, sections.length])
  return (
    <>
      {reduced ? <StaticHero /> : <PortalHero />}
      {sections.slice(0, shown).map((S, i) => (
        <S key={i} />
      ))}
      {shown < sections.length && <div style={{ minHeight: '100vh' }} />}
    </>
  )
}
