import { useMemo, useState } from 'react'
import { motion, useMotionValue, useSpring, useTransform } from 'motion/react'
import { img, srcSet } from '../data/services'
import { rng } from '../lib/rng'
import { Arrow, ConceptTag, Icon, Reveal, SplitWords } from '../components/ui'
import { Contact, NextService, scrollToContact } from '../components/layout'
import './brand.css'

const E = [0.22, 1, 0.36, 1]
const T0 = 0.9 // wait for the page curtain

function Particles() {
  const pts = useMemo(() => {
    const r = rng(9)
    return Array.from({ length: 36 }, (_, i) => {
      const a = (i / 36) * Math.PI * 2
      const far = 260 + r() * 200
      const fa = r() * Math.PI * 2
      return { x0: Math.cos(fa) * far, y0: Math.sin(fa) * far, x1: Math.cos(a) * 92, y1: Math.sin(a) * 92, d: r() * 0.5, s: 1.2 + r() * 2.2 }
    })
  }, [])
  return pts.map((p, i) => (
    <motion.circle
      key={i}
      r={p.s}
      fill="#b8863f"
      initial={{ cx: p.x0, cy: p.y0, opacity: 0 }}
      animate={{ cx: p.x1, cy: p.y1, opacity: [0, 1, 1, 0] }}
      transition={{ duration: 1.5, delay: T0 + p.d, ease: E, opacity: { duration: 2, delay: T0 + p.d, times: [0, 0.2, 0.7, 1] } }}
    />
  ))
}

function Seal() {
  return (
    <svg viewBox="-120 -120 240 240" className="seal" aria-hidden="true">
      <defs>
        <linearGradient id="sealGold" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#e9cf96" />
          <stop offset=".5" stopColor="#b8863f" />
          <stop offset="1" stopColor="#9C7A3C" />
        </linearGradient>
        <linearGradient id="shine" x1="0" x2="1">
          <stop offset="0" stopColor="#fff" stopOpacity="0" />
          <stop offset=".5" stopColor="#fff" stopOpacity=".85" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
        <clipPath id="sealClip">
          <circle r="96" />
        </clipPath>
      </defs>
      <Particles />
      <motion.circle
        r="92"
        fill="#FBF9F4"
        initial={{ scale: 0.6, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 1.2, delay: T0 + 1.2, ease: E }}
      />
      <motion.circle
        r="92"
        fill="none"
        stroke="url(#sealGold)"
        strokeWidth="2.2"
        initial={{ pathLength: 0, rotate: -90 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 1.4, delay: T0 + 0.9, ease: E }}
      />
      <motion.circle
        r="80"
        fill="none"
        stroke="#b8863f"
        strokeWidth=".7"
        strokeDasharray="1 4"
        initial={{ opacity: 0, rotate: 0 }}
        animate={{ opacity: 1, rotate: 360 }}
        transition={{ opacity: { delay: T0 + 1.8, duration: 1 }, rotate: { duration: 60, repeat: Infinity, ease: 'linear' } }}
      />
      {/* monogram A */}
      <motion.path
        d="M-30 40 L0 -46 L30 40"
        fill="none"
        stroke="#1f1a17"
        strokeWidth="5"
        strokeLinejoin="round"
        strokeLinecap="round"
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 1.1, delay: T0 + 1.7, ease: E }}
      />
      <motion.path
        d="M-17 6 H17"
        stroke="#b8863f"
        strokeWidth="4"
        strokeLinecap="round"
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 0.6, delay: T0 + 2.5, ease: E }}
      />
      <motion.circle cx="0" cy="58" r="3" fill="#b8863f" initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: T0 + 2.8, type: 'spring' }} />
      {/* light sweep */}
      <g clipPath="url(#sealClip)">
        <motion.rect
          y="-120"
          width="60"
          height="240"
          fill="url(#shine)"
          initial={{ x: -200, opacity: 0.0 }}
          animate={{ x: 160, opacity: [0, 0.7, 0] }}
          transition={{ duration: 1.2, delay: T0 + 3, ease: 'easeInOut' }}
        />
      </g>
    </svg>
  )
}

function Wordmark() {
  const letters = 'AURÈLE'.split('')
  return (
    <div className="wordmark" aria-label="Aurèle — Maison de Parfum">
      <motion.div
        className="wm-letters"
        initial={{ letterSpacing: '0.9em', opacity: 0 }}
        animate={{ letterSpacing: '0.34em', opacity: 1 }}
        transition={{ duration: 1.6, delay: T0 + 2.9, ease: E }}
        aria-hidden="true"
      >
        {letters.map((l, i) => (
          <motion.span key={i} initial={{ y: 18, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ duration: 0.8, delay: T0 + 2.9 + i * 0.06, ease: E }}>
            {l}
          </motion.span>
        ))}
      </motion.div>
      <motion.div className="wm-tag" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: T0 + 3.6, duration: 1 }}>
        Maison de Parfum
      </motion.div>
    </div>
  )
}

function Card({ className, depth = 1, delay = 0, from = [0, 0], rotate = 0, mx, my, children }) {
  const x = useTransform(mx, (v) => v * depth * 18)
  const y = useTransform(my, (v) => v * depth * 18)
  return (
    <motion.div className={`b-card ${className}`} style={{ x, y }}>
      <motion.div
        className="b-card-inner"
        initial={{ opacity: 0, x: from[0], y: from[1], rotate: 0, scale: 0.6 }}
        animate={{ opacity: 1, x: 0, y: 0, rotate, scale: 1 }}
        transition={{ duration: 1.2, delay: T0 + 3.7 + delay, ease: E }}
      >
        {children}
      </motion.div>
    </motion.div>
  )
}

function Board({ mx, my }) {
  return (
    <>
      <Card className="c-palette" depth={1.2} delay={0} from={[180, 120]} rotate={-4} mx={mx} my={my}>
        <div className="b-label">Palette</div>
        <div className="swatches">
          {['#1f1a17', '#b8863f', '#EDE4D0', '#A6B5B0', '#FBF9F4'].map((c) => (
            <span key={c} style={{ background: c }} title={c} />
          ))}
        </div>
      </Card>
      <Card className="c-type" depth={0.7} delay={0.1} from={[-160, 120]} rotate={3} mx={mx} my={my}>
        <div className="b-label">Typography</div>
        <div className="type-aa">
          <span className="serif">Aa</span>
          <span style={{ fontFamily: 'var(--f-display)', fontWeight: 300 }}>Aa</span>
        </div>
        <div className="b-small">Cormorant · Jost</div>
      </Card>
      <Card className="c-bottle" depth={1.5} delay={0.2} from={[-200, -100]} rotate={-3} mx={mx} my={my}>
        <svg viewBox="0 0 100 140" className="bottle" aria-hidden="true">
          <rect x="38" y="8" width="24" height="20" rx="3" fill="#b8863f" />
          <rect x="44" y="28" width="12" height="8" fill="#9C7A3C" />
          <rect x="16" y="36" width="68" height="96" rx="10" fill="#E8D7AC" stroke="#b8863f" />
          <rect x="16" y="36" width="68" height="96" rx="10" fill="url(#glassG)" />
          <rect x="30" y="66" width="40" height="36" rx="2" fill="#1f1a17" />
          <path d="M44 94 L50 74 L56 94" stroke="#e9cf96" strokeWidth="1.6" fill="none" />
          <defs>
            <linearGradient id="glassG" x1="0" x2="1">
              <stop offset="0" stopColor="#fff" stopOpacity=".5" />
              <stop offset=".3" stopColor="#fff" stopOpacity="0" />
            </linearGradient>
          </defs>
        </svg>
        <div className="b-label" style={{ textAlign: 'center' }}>
          Packaging
        </div>
      </Card>
      <Card className="c-pattern" depth={0.9} delay={0.3} from={[160, -120]} rotate={5} mx={mx} my={my}>
        <div className="pattern" />
      </Card>
      <Card className="c-photo" depth={1.8} delay={0.4} from={[120, 0]} rotate={-2} mx={mx} my={my}>
        <img src={img('perfume', 800)} alt="" />
        <div className="b-photo-cap">@aurele · launch post</div>
      </Card>
    </>
  )
}

function BrandMoment() {
  const [run, setRun] = useState(0)
  const mx0 = useMotionValue(0)
  const my0 = useMotionValue(0)
  const mx = useSpring(mx0, { stiffness: 80, damping: 20 })
  const my = useSpring(my0, { stiffness: 80, damping: 20 })
  return (
    <div
      className="stage"
      onPointerMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect()
        mx0.set(((e.clientX - r.left) / r.width - 0.5) * 2)
        my0.set(((e.clientY - r.top) / r.height - 0.5) * 2)
      }}
      onPointerLeave={() => (mx0.set(0), my0.set(0))}
    >
      <div key={run} className="stage-inner">
        <div className="stage-glow" aria-hidden="true" />
        <Board mx={mx} my={my} />
        <div className="stage-center">
          <Seal />
          <Wordmark />
        </div>
      </div>
      <div className="stage-foot">
        <ConceptTag>Concept identity · Aurèle</ConceptTag>
        <button className="btn btn-ghost" style={{ '--h': '40px', padding: '0 16px', fontSize: 13 }} onClick={() => setRun((r) => r + 1)}>
          <Icon name="replay" size={16} /> Replay moment
        </button>
      </div>
    </div>
  )
}

const kit = [
  { i: 'spark', t: 'Signature brand moment', d: 'A 3–6 second animated reveal for launches, reels, screens and events.' },
  { i: 'palette', t: 'Identity system', d: 'Logo, monogram, palette, typography and rules that hold together everywhere.' },
  { i: 'box', t: 'Packaging & merch in 3D', d: 'See bottles, boxes and merchandise rendered before a single print run.' },
  { i: 'layers', t: 'Brand world', d: 'Sets, textures and mood that make every campaign unmistakably yours.' },
  { i: 'type', t: 'Voice & taglines', d: 'Naming, taglines and the words that sit next to the visuals.' },
  { i: 'film', t: 'Launch toolkit', d: 'Social templates, motion stings and decks your team can use on day one.' },
]

export default function Brand() {
  return (
    <>
      <section className="b-hero grain" aria-label="Brand identity and brand moments">
        <div className="wrap b-hero-grid">
          <div className="p-hero-copy b-copy">
            <span className="crumb">
              <a href="/">Home</a> / 03 Brand Design
            </span>
            <SplitWords text="A brand is a *moment* remembered." className="display b-title" delay={T0 + 0.1} />
            <motion.p className="lead" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: T0 + 0.6, duration: 1 }}>
              We design identities around one signature moment — the reveal people screenshot, replay and remember. Watch
              one unfold for a concept fragrance house.
            </motion.p>
            <motion.div className="btn-row" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: T0 + 0.8, duration: 1 }}>
              <a className="btn btn-primary" href="#contact" onClick={scrollToContact}>
                Create your moment <Arrow size={16} />
              </a>
            </motion.div>
          </div>
          <BrandMoment />
        </div>
      </section>

      <section className="section" aria-labelledby="bw-title">
        <div className="wrap split">
          <Reveal className="split-media">
            <img src={img('pavilion')} srcSet={srcSet('pavilion')} sizes="(max-width: 860px) 100vw, 50vw" alt="Concept brand world: perfume, gifts and apparel displayed in a stone pavilion in the jungle" loading="lazy" />
            <ConceptTag />
          </Reveal>
          <Reveal delay={0.1}>
            <span className="eyebrow">Brand worlds</span>
            <h2 id="bw-title" className="h2" style={{ marginTop: 18 }}>
              Not a logo. A place your brand <em>lives.</em>
            </h2>
            <p className="lead" style={{ marginTop: 20 }}>
              From the fragrance to the tote bag, every touchpoint is designed and rendered in one world — so your launch looks
              finished before production starts.
            </p>
            <ul className="ticks">
              <li>Identity, packaging and merchandise in one system</li>
              <li>Photoreal 3D previews for every product</li>
              <li>Motion rules so the brand moves the same everywhere</li>
            </ul>
          </Reveal>
        </div>
      </section>

      <section className="section champagne" aria-labelledby="kit-title">
        <div className="wrap">
          <div className="section-head">
            <Reveal>
              <span className="eyebrow">The kit</span>
              <h2 id="kit-title" className="h2" style={{ marginTop: 18 }}>
                Everything a brand needs to <em>arrive.</em>
              </h2>
            </Reveal>
          </div>
          <div className="features">
            {kit.map((f, i) => (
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
      <Contact defaultService="brand" />
      <NextService current="brand" />
    </>
  )
}
