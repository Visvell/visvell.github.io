import { motion, useMotionValue, useSpring, useTransform } from 'motion/react'
import { img, srcSet } from '../data/services'
import { Arrow, ConceptTag, Icon, Reveal, SplitWords } from '../components/ui'
import { Contact, NextService, scrollToContact } from '../components/layout'
import './websites.css'

const E = [0.22, 1, 0.36, 1]

function MiniSite({ kind }) {
  if (kind === 'estate')
    return (
      <div className="ms ms-estate">
        <div className="ms-nav">
          <b>ÉLARA RESIDENCES</b>
          <span>Homes · Amenities · Enquire</span>
        </div>
        <div className="ms-hero" style={{ backgroundImage: `url(${img('villa', 800)})` }}>
          <div className="ms-hero-t">
            Live above
            <br />
            <em>the canopy.</em>
          </div>
        </div>
        <div className="ms-row">
          <div className="ms-stat">
            <b>4 & 5</b>BHK villas
          </div>
          <div className="ms-stat">
            <b>2.4</b>acre estate
          </div>
          <div className="ms-stat">
            <b>2027</b>possession
          </div>
        </div>
        <div className="ms-grid">
          <span style={{ backgroundImage: `url(${img('pavilion', 800)})` }} />
          <span style={{ backgroundImage: `url(${img('villa', 800)})`, backgroundPosition: 'left' }} />
          <span style={{ backgroundImage: `url(${img('techgarden', 800)})` }} />
        </div>
        <div className="ms-cta">Book a private walkthrough</div>
        <div className="ms-lines">
          <i />
          <i />
          <i />
        </div>
      </div>
    )
  if (kind === 'fashion')
    return (
      <div className="ms ms-fashion">
        <div className="ms-nav">
          <b>MAISON NOIR</b>
          <span>New · Men · Women · Bag (2)</span>
        </div>
        <div className="ms-split">
          <div className="ms-hero tall" style={{ backgroundImage: `url(${img('pavilion', 800)})`, backgroundPosition: '85% center' }} />
          <div className="ms-copy">
            <small>SS 27 · Rainforest</small>
            <div className="ms-hero-t dark">
              Quiet
              <br />
              <em>luxury.</em>
            </div>
            <div className="ms-cta">Shop the edit</div>
          </div>
        </div>
        <div className="ms-products">
          {['Linen tee', 'Overshirt', 'Cap', 'Tote'].map((p) => (
            <div key={p}>
              <span />
              {p}
            </div>
          ))}
        </div>
      </div>
    )
  return (
    <div className="ms ms-hotel">
      <div className="ms-nav light">
        <b>VERDÉ RETREAT</b>
        <span>Stay · Dine · Spa · Book</span>
      </div>
      <div className="ms-hero full" style={{ backgroundImage: `url(${img('perfume', 800)})` }}>
        <div className="ms-hero-t">
          A forest,
          <br />
          <em>reserved.</em>
        </div>
        <div className="ms-book">
          <span>Check-in · 12 Feb</span>
          <span>2 guests</span>
          <b>Check availability</b>
        </div>
      </div>
    </div>
  )
}

function Browser({ kind, url, className, depth, z, mx, my, delay }) {
  const x = useTransform(mx, (v) => v * depth * 22)
  const y = useTransform(my, (v) => v * depth * 14)
  return (
    <motion.div className={`browser ${className}`} style={{ x, y, z }}>
      <motion.div
        className="browser-inner"
        initial={{ opacity: 0, y: 120, rotateX: 30 }}
        animate={{ opacity: 1, y: 0, rotateX: 0 }}
        transition={{ duration: 1.3, delay, ease: E }}
      >
        <div className="b-chrome">
          <span className="dots">
            <i />
            <i />
            <i />
          </span>
          <span className="url">{url}</span>
        </div>
        <div className="b-view">
          <div className="b-scroll">
            <MiniSite kind={kind} />
          </div>
        </div>
      </motion.div>
    </motion.div>
  )
}

function Showcase() {
  const mx0 = useMotionValue(0)
  const my0 = useMotionValue(0)
  const mx = useSpring(mx0, { stiffness: 60, damping: 18 })
  const my = useSpring(my0, { stiffness: 60, damping: 18 })
  const rotY = useTransform(mx, (v) => -14 + v * 6)
  const rotX = useTransform(my, (v) => 8 - v * 5)
  const phoneX = useTransform(mx, (v) => v * 40)
  const phoneY = useTransform(my, (v) => v * 24)
  return (
    <div
      className="showcase"
      onPointerMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect()
        mx0.set(((e.clientX - r.left) / r.width - 0.5) * 2)
        my0.set(((e.clientY - r.top) / r.height - 0.5) * 2)
      }}
      onPointerLeave={() => (mx0.set(0), my0.set(0))}
      aria-hidden="true"
    >
      <motion.div className="showcase-3d" style={{ rotateY: rotY, rotateX: rotX }}>
        <Browser kind="hotel" url="verde-retreat.com" className="w-back" depth={0.5} z={-160} mx={mx} my={my} delay={1.1} />
        <Browser kind="fashion" url="maisonnoir.in" className="w-mid" depth={1} z={-60} mx={mx} my={my} delay={1.25} />
        <Browser kind="estate" url="elara-residences.com" className="w-front" depth={1.6} z={60} mx={mx} my={my} delay={1.4} />
        <motion.div className="phone" style={{ x: phoneX, y: phoneY, z: 140 }}>
          <motion.div
            className="phone-inner"
            initial={{ opacity: 0, y: 140 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1.3, delay: 1.6, ease: E }}
          >
          <div className="phone-screen">
            <div className="b-scroll slow">
              <MiniSite kind="estate" />
            </div>
          </div>
          </motion.div>
        </motion.div>
      </motion.div>
      <motion.div className="perf-chip" initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 2.3, duration: 0.6, ease: E }}>
        <svg width="44" height="44" viewBox="0 0 44 44">
          <circle cx="22" cy="22" r="18" fill="none" stroke="rgba(15,36,32,.1)" strokeWidth="4" />
          <motion.circle
            cx="22"
            cy="22"
            r="18"
            fill="none"
            stroke="#3d8f63"
            strokeWidth="4"
            strokeLinecap="round"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 0.98 }}
            transition={{ delay: 2.5, duration: 1.4, ease: E }}
            style={{ rotate: -90, originX: '50%', originY: '50%' }}
          />
          <text x="22" y="27" textAnchor="middle" fontSize="13" fontFamily="Jost" fill="#1f1a17">
            90+
          </text>
        </svg>
        <div>
          <b>Performance</b>
          <span>Lighthouse target</span>
        </div>
      </motion.div>
    </div>
  )
}

const features = [
  { i: 'cube', t: 'Immersive 3D & motion', d: 'Real-time 3D, scroll stories and walkthroughs that make visitors stay.' },
  { i: 'bolt', t: 'Fast on every phone', d: 'Lazy-loaded media and lean code, built for real Indian mobile networks.' },
  { i: 'search', t: 'Found on Google', d: 'Technical SEO, structured data and pages written to rank.' },
  { i: 'layers', t: 'Easy to update', d: 'A CMS your team can use — new projects, collections or rooms in minutes.' },
  { i: 'users', t: 'Leads, not just looks', d: 'Enquiry flows, WhatsApp, CRM hand-off and analytics wired in.' },
  { i: 'globe', t: 'Ready for the world', d: 'Multilingual, multi-currency and accessible by default.' },
]

export default function Websites() {
  return (
    <>
      <section className="w-hero grain" aria-label="Website design and development">
        <div className="wrap w-hero-grid">
          <div className="p-hero-copy">
            <span className="crumb">
              <a href="/">Home</a> / 04 3D Web Platform
            </span>
            <SplitWords text="Websites that feel like *walking in.*" className="display w-title" delay={1} />
            <motion.p className="lead" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.5, duration: 1 }}>
              Immersive, fast websites for residences, maisons and hotels — designed with the same eye as our films and built
              to turn visitors into enquiries.
            </motion.p>
            <motion.div className="btn-row" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.7, duration: 1 }}>
              <a className="btn btn-primary" href="#contact" onClick={scrollToContact}>
                Plan your website <Arrow size={16} />
              </a>
            </motion.div>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 2, duration: 1 }}>
              <ConceptTag>Concept layouts · fictional brands</ConceptTag>
            </motion.div>
          </div>
          <Showcase />
        </div>
      </section>

      <section className="section" aria-labelledby="wf-title">
        <div className="wrap">
          <div className="section-head">
            <Reveal>
              <span className="eyebrow">Built in</span>
              <h2 id="wf-title" className="h2" style={{ marginTop: 18 }}>
                Beautiful is the start, <em>not the finish.</em>
              </h2>
            </Reveal>
            <Reveal delay={0.1}>
              <p className="lead">This website is itself the demo: 3D, motion and real content — and it still loads fast on a phone.</p>
            </Reveal>
          </div>
          <div className="features">
            {features.map((f, i) => (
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

      <section className="section champagne" aria-labelledby="ws-title">
        <div className="wrap split">
          <Reveal className="split-media">
            <img src={img('screens')} srcSet={srcSet('screens')} sizes="(max-width: 860px) 100vw, 50vw" alt="Concept: five glowing website screens for real estate, fashion, hotel, dining and spa standing in a forest" loading="lazy" />
            <ConceptTag />
          </Reveal>
          <Reveal delay={0.1}>
            <span className="eyebrow">One studio, every industry</span>
            <h2 id="ws-title" className="h2" style={{ marginTop: 18 }}>
              Residences. Fashion. Hotels. <em>Dining. Spa.</em>
            </h2>
            <p className="lead" style={{ marginTop: 20 }}>
              Because we also make the films, renders and brand, your website arrives with visuals that already belong together.
            </p>
            <ul className="ticks">
              <li>Design, copy, 3D and development under one roof</li>
              <li>Launch in weeks, not months</li>
              <li>Care plans for updates, hosting and growth</li>
            </ul>
          </Reveal>
        </div>
      </section>
      <Contact defaultService="web" />
      <NextService current="web" />
    </>
  )
}
