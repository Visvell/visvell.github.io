import { useEffect, useRef, useState } from 'react'
import { motion, useScroll, useSpring, useTransform } from 'motion/react'
import { img, srcSet } from '../data/services'
import { usePrefersReducedMotion } from '../lib/hooks'
import { Arrow, ConceptTag, Icon, Reveal, SplitWords } from '../components/ui'
import { Contact, NextService, scrollToContact } from '../components/layout'
import './video.css'

function Timecode({ videoRef }) {
  const ref = useRef(null)
  useEffect(() => {
    let raf
    const tick = () => {
      const v = videoRef.current
      if (v && ref.current) {
        const t = v.currentTime
        const f = Math.floor((t % 1) * 24)
        const s = Math.floor(t) % 60
        const m = Math.floor(t / 60)
        ref.current.textContent = `00:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}:${String(f).padStart(2, '0')}`
      }
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [videoRef])
  return <span ref={ref}>00:00:00:00</span>
}

function CinemaHero() {
  const videoRef = useRef(null)
  const hero = useRef(null)
  const reduced = usePrefersReducedMotion()
  const [playing, setPlaying] = useState(!reduced)
  const [muted, setMuted] = useState(true)
  const { scrollYProgress } = useScroll({ target: hero, offset: ['start start', 'end start'] })
  const scale = useTransform(scrollYProgress, [0, 1], [1, 1.15])
  const textY = useTransform(scrollYProgress, [0, 1], [0, 160])

  useEffect(() => {
    const v = videoRef.current
    if (!v) return
    if (playing) v.play().catch(() => setPlaying(false))
    else v.pause()
  }, [playing])

  return (
    <section ref={hero} className="cine on-dark" aria-label="Video and image production">
      <motion.div
        className="cine-frame"
        initial={reduced ? false : { clipPath: 'inset(22% 30% 22% 30% round 28px)' }}
        animate={{ clipPath: 'inset(0% 0% 0% 0% round 0px)' }}
        transition={{ duration: 1.8, delay: 0.9, ease: [0.65, 0, 0.35, 1] }}
      >
        <motion.video
          ref={videoRef}
          className="cine-video"
          style={{ scale }}
          src="/media/gold-ring.mp4"
          muted={muted}
          loop
          playsInline
          autoPlay={!reduced}
          preload="auto"
          aria-label="Concept film: a gold ring glowing on still water"
        />
        <div className="cine-shade" aria-hidden="true" />
      </motion.div>

      {/* camera HUD */}
      <motion.div className="cine-hud" aria-hidden="true" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 2.4, duration: 1 }}>
        <span className="corner tl" />
        <span className="corner tr" />
        <span className="corner bl" />
        <span className="corner br" />
        <div className="hud-row top">
          <span className="rec">
            <i /> REC
          </span>
          <span>4K · 24 FPS · ProRes 4444</span>
        </div>
        <div className="hud-row bottom">
          <Timecode videoRef={videoRef} />
          <span>ISO 400 · 1/48 · T1.8</span>
        </div>
      </motion.div>

      <motion.div className="cine-copy" style={{ y: textY }}>
        <div className="wrap">
          <div className="p-hero-copy">
            <span className="crumb" style={{ color: 'rgba(245,242,235,.7)' }}>
              <a href="/">Home</a> / 02 Visuals &amp; Motion
            </span>
            <SplitWords text="Motion that sells *the feeling.*" className="display" delay={2.1} />
            <motion.p className="lead" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 2.6, duration: 1 }}>
              CGI product films, AI-assisted campaigns and photoreal stills for fragrance, jewellery, fashion and spaces —
              without the cost of a physical shoot.
            </motion.p>
            <motion.div className="btn-row" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 2.8, duration: 1 }}>
              <a className="btn btn-gold" href="#contact" onClick={scrollToContact}>
                Brief a film <Arrow size={16} />
              </a>
              <button className="btn btn-ghost on-dark" onClick={() => setPlaying((p) => !p)} aria-label={playing ? 'Pause film' : 'Play film'}>
                <Icon name={playing ? 'pause' : 'play'} size={16} /> {playing ? 'Pause' : 'Play'}
              </button>
              <button className="btn btn-ghost on-dark" style={{ width: 52, padding: 0 }} onClick={() => setMuted((m) => !m)} aria-label={muted ? 'Unmute' : 'Mute'}>
                <Icon name={muted ? 'mute' : 'sound'} size={18} />
              </button>
            </motion.div>
          </div>
        </div>
      </motion.div>
      <div className="cine-tag">
        <ConceptTag>Concept film</ConceptTag>
      </div>
    </section>
  )
}

const reel = [
  { image: 'perfume', t: 'Emerald garden parfum', k: 'Fragrance · CGI still' },
  { image: 'villa', t: 'Blueprint to villa', k: 'Architecture · key visual' },
  { image: 'pavilion', t: 'Jungle pavilion', k: 'Merch & D2C · set design' },
  { image: 'screens', t: 'Forest screens', k: 'Digital · campaign' },
  { image: 'techgarden', t: 'Tech garden', k: 'Product · launch visual' },
]

// Vertical scroll drives a horizontal film strip.
function Reel() {
  const ref = useRef(null)
  const track = useRef(null)
  const dist = useRef(0)
  useEffect(() => {
    const measure = () => {
      if (track.current) dist.current = Math.max(0, track.current.scrollWidth - window.innerWidth)
    }
    measure()
    window.addEventListener('resize', measure)
    return () => window.removeEventListener('resize', measure)
  }, [])
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] })
  const raw = useTransform(scrollYProgress, (p) => -dist.current * Math.min(1, Math.max(0, (p - 0.05) / 0.9)))
  const x = useSpring(raw, { stiffness: 120, damping: 30 })
  return (
    <section ref={ref} className="reel" aria-labelledby="reel-title">
      <div className="reel-sticky">
        <div className="wrap reel-head">
          <span className="eyebrow">Stills that move</span>
          <h2 id="reel-title" className="h2">
            Every frame, <em>art-directed.</em>
          </h2>
        </div>
        <motion.ul ref={track} className="reel-track" style={{ x }}>
          {reel.map((r, i) => (
            <li key={r.image} className="reel-card">
              <div className="reel-img">
                <img src={img(r.image)} srcSet={srcSet(r.image)} sizes="(max-width: 760px) 80vw, 34vw" alt={`${r.t} — concept still`} loading="lazy" />
              </div>
              <div className="reel-meta">
                <span className="reel-no">0{i + 1}</span>
                <div>
                  <div className="h3">{r.t}</div>
                  <div className="muted" style={{ fontSize: 14 }}>
                    {r.k} · concept
                  </div>
                </div>
              </div>
            </li>
          ))}
        </motion.ul>
      </div>
    </section>
  )
}

const offers = [
  { i: 'film', t: 'CGI product films', d: 'Hero films for launches: liquid, light, gold and glass, simulated to the frame.' },
  { i: 'spark', t: 'AI-assisted campaigns', d: 'Fast concept-to-campaign with AI, finished by artists so it never looks generic.' },
  { i: 'cube', t: 'Photoreal stills', d: 'Catalogue, e-commerce and key visuals rendered from CAD or a single sample.' },
  { i: 'layers', t: 'Social cut-downs', d: 'Reels, stories and loops in every ratio, delivered with the master.' },
  { i: 'play', t: 'Motion design', d: 'Typography, logo stings and transitions that carry your brand voice.' },
  { i: 'bolt', t: 'Fast turnarounds', d: 'Reusable 3D assets mean the next season costs a fraction of the first.' },
]

export default function VideoImage() {
  return (
    <>
      <CinemaHero />
      <section className="section" aria-labelledby="vi-title">
        <div className="wrap split">
          <Reveal>
            <span className="eyebrow">Why CGI</span>
            <h2 id="vi-title" className="h2" style={{ marginTop: 18 }}>
              No location. No weather. <em>No limits.</em>
            </h2>
            <p className="lead" style={{ marginTop: 20 }}>
              A perfume bottle on a mossy stone in a rainforest at golden hour — built, lit and filmed entirely in 3D. Change
              the season, the bottle or the light with a revision, not a reshoot.
            </p>
            <ul className="ticks">
              <li>Built from packaging files or one physical sample</li>
              <li>Every format: 16:9 film, 9:16 reels, print stills</li>
              <li>Assets you can reuse for every future campaign</li>
            </ul>
          </Reveal>
          <Reveal className="split-media" delay={0.1}>
            <img src={img('perfume')} srcSet={srcSet('perfume')} sizes="(max-width: 860px) 100vw, 50vw" alt="Concept: gold perfume bottle on a mossy rock in a misty rainforest set" loading="lazy" />
            <ConceptTag />
          </Reveal>
        </div>
      </section>
      <Reel />
      <section className="section champagne" aria-labelledby="vo-title">
        <div className="wrap">
          <div className="section-head">
            <Reveal>
              <span className="eyebrow">What we produce</span>
              <h2 id="vo-title" className="h2" style={{ marginTop: 18 }}>
                Films and frames, <em>end to end.</em>
              </h2>
            </Reveal>
          </div>
          <div className="features">
            {offers.map((f, i) => (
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
      <Contact defaultService="motion" />
      <NextService current="motion" />
    </>
  )
}
