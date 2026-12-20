import { useEffect, useState } from 'react'
import { AnimatePresence, animate, motion, useMotionValue, useTransform } from 'motion/react'
import { img, srcSet } from '../data/services'
import { usePrefersReducedMotion } from '../lib/hooks'
import { Arrow, ConceptTag, Icon, Reveal, SplitWords } from '../components/ui'
import { Contact, NextService, scrollToContact } from '../components/layout'
import './apps.css'

const E = [0.22, 1, 0.36, 1]
const D = 1.1 // start after page curtain

function Counter({ to, prefix = '', suffix = '', delay = 0, decimals = 0 }) {
  const v = useMotionValue(0)
  const text = useTransform(v, (n) => prefix + n.toLocaleString('en-IN', { minimumFractionDigits: decimals, maximumFractionDigits: decimals }) + suffix)
  useEffect(() => {
    const c = animate(v, to, { duration: 1.8, delay, ease: E })
    return () => c.stop()
  }, [to, delay, v])
  return <motion.span>{text}</motion.span>
}

const LINE = 'M0 92 C 30 88, 50 70, 80 74 S 130 50, 160 56 S 210 30, 240 34 S 290 14, 320 10'
const AREA = LINE + ' L320 120 L0 120 Z'

const seedOrders = [
  { id: 'VS-2041', who: 'Villa 12 · site visit', st: 'Confirmed' },
  { id: 'VS-2040', who: 'Unit 7B · booking amount', st: 'Paid' },
  { id: 'VS-2039', who: 'Parfum restock · 240 pcs', st: 'Packed' },
]
const incoming = [
  { who: 'Penthouse 3 · enquiry', st: 'New' },
  { who: 'Tote bag · 60 pcs', st: 'Packed' },
  { who: 'Suite 204 · 3 nights', st: 'Confirmed' },
  { who: 'Villa 4 · site visit', st: 'New' },
  { who: 'Ring collection · invoice', st: 'Paid' },
]

function Orders() {
  const reduced = usePrefersReducedMotion()
  const [rows, setRows] = useState(seedOrders)
  useEffect(() => {
    if (reduced) return
    let n = 2042
    let i = 0
    const t = setInterval(() => {
      const next = { id: `VS-${n++}`, ...incoming[i++ % incoming.length] }
      setRows((r) => [next, ...r].slice(0, 4))
    }, 3200)
    return () => clearInterval(t)
  }, [reduced])
  return (
    <ul className="orders">
      <AnimatePresence initial={false}>
        {rows.map((r) => (
          <motion.li
            key={r.id}
            layout
            initial={{ opacity: 0, x: -20, backgroundColor: 'rgba(197,160,89,.25)' }}
            animate={{ opacity: 1, x: 0, backgroundColor: 'rgba(197,160,89,0)' }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.6, ease: E, backgroundColor: { duration: 2 } }}
          >
            <span className="o-id">{r.id}</span>
            <span className="o-who">{r.who}</span>
            <span className={`pill p-${r.st.toLowerCase()}`}>{r.st}</span>
          </motion.li>
        ))}
      </AnimatePresence>
    </ul>
  )
}

function Dashboard() {
  const bars = [38, 52, 44, 68, 60, 82, 74]
  return (
    <motion.div className="dash" initial={{ opacity: 0, y: 60 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1.2, delay: D, ease: E }}>
      <aside className="dash-side">
        <span className="ds-logo" />
        {['chart', 'users', 'box', 'calendar', 'shield'].map((i, k) => (
          <span key={i} className={`ds-ic ${k === 0 ? 'on' : ''}`}>
            <Icon name={i} size={16} />
          </span>
        ))}
      </aside>
      <div className="dash-main">
        <div className="dash-top">
          <div>
            <div className="dt-k">Good morning</div>
            <div className="dt-t">Operations overview</div>
          </div>
          <span className="live">
            <i /> Live
          </span>
        </div>
        <div className="kpis">
          <div className="kpi">
            <span>Revenue · month</span>
            <b>
              <Counter to={48.6} prefix="₹" suffix=" L" decimals={1} delay={D + 0.4} />
            </b>
            <em>+18.2%</em>
          </div>
          <div className="kpi">
            <span>Site visits</span>
            <b>
              <Counter to={326} delay={D + 0.5} />
            </b>
            <em>+42</em>
          </div>
          <div className="kpi">
            <span>Orders shipped</span>
            <b>
              <Counter to={1284} delay={D + 0.6} />
            </b>
            <em>98.4% on time</em>
          </div>
        </div>
        <div className="charts">
          <div className="chart">
            <div className="c-head">Bookings trend</div>
            <svg viewBox="0 0 320 120" preserveAspectRatio="none" className="line-chart" aria-hidden="true">
              <defs>
                <linearGradient id="area" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0" stopColor="#b8863f" stopOpacity=".35" />
                  <stop offset="1" stopColor="#b8863f" stopOpacity="0" />
                </linearGradient>
              </defs>
              {[30, 60, 90].map((y) => (
                <line key={y} x1="0" x2="320" y1={y} y2={y} stroke="rgba(15,36,32,.07)" />
              ))}
              <motion.path d={AREA} fill="url(#area)" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: D + 1.4, duration: 1 }} />
              <motion.path
                d={LINE}
                fill="none"
                stroke="#9C7A3C"
                strokeWidth="2.2"
                strokeLinecap="round"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ delay: D + 0.6, duration: 1.8, ease: E }}
              />
              <motion.circle cx="320" cy="10" r="4" fill="#1f1a17" stroke="#b8863f" strokeWidth="2" initial={{ scale: 0 }} animate={{ scale: [0, 1.4, 1] }} transition={{ delay: D + 2.3, duration: 0.6 }} />
            </svg>
          </div>
          <div className="chart">
            <div className="c-head">Inventory by week</div>
            <div className="bars">
              {bars.map((h, i) => (
                <motion.span
                  key={i}
                  style={{ height: `${h}%` }}
                  initial={{ scaleY: 0 }}
                  animate={{ scaleY: 1 }}
                  transition={{ delay: D + 0.8 + i * 0.07, duration: 0.9, ease: E }}
                  className={i === 5 ? 'hi' : ''}
                />
              ))}
            </div>
          </div>
        </div>
        <div className="c-head" style={{ marginTop: 4 }}>
          Latest activity
        </div>
        <Orders />
      </div>
    </motion.div>
  )
}

function PhoneApp() {
  return (
    <motion.div className="app-phone" initial={{ opacity: 0, y: 80, rotate: -4 }} animate={{ opacity: 1, y: 0, rotate: -4 }} transition={{ duration: 1.2, delay: D + 0.3, ease: E }}>
      <div className="ap-screen">
        <div className="ap-img" style={{ backgroundImage: `url(${img('villa', 800)})` }} />
        <div className="ap-body">
          <div className="ap-t">Book a site visit</div>
          <div className="ap-field">
            <Icon name="calendar" size={12} /> Sat, 14 Feb · 11:00
          </div>
          <div className="ap-field">
            <Icon name="map" size={12} /> Villa 12 · East wing
          </div>
          <div className="ap-field">
            <Icon name="users" size={12} /> 2 guests
          </div>
          <motion.div className="ap-btn" animate={{ scale: [1, 0.96, 1] }} transition={{ delay: D + 2.2, duration: 0.4, repeat: Infinity, repeatDelay: 2.8 }}>
            Confirm visit
          </motion.div>
        </div>
      </div>
    </motion.div>
  )
}

function Connector() {
  const path = 'M70 330 C 140 330, 150 220, 230 220'
  return (
    <svg className="connector" viewBox="0 0 260 400" aria-hidden="true">
      <motion.path d={path} fill="none" stroke="#b8863f" strokeWidth="2" strokeLinecap="round" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ delay: D + 1, duration: 1.2, ease: E }} />
      <path d={path} fill="none" stroke="#e9cf96" strokeWidth="2" strokeDasharray="2 14" strokeLinecap="round" className="flow" />
      <circle r="4" fill="#e9cf96" className="packet">
        <animateMotion dur="3.2s" repeatCount="indefinite" path={path} begin="2.4s" />
      </circle>
    </svg>
  )
}

const modules = [
  { i: 'users', t: 'CRM & lead pipeline', d: 'Every enquiry from web, WhatsApp and portals in one place, with follow-ups.' },
  { i: 'calendar', t: 'Bookings & site visits', d: 'Self-serve booking for buyers, guests and clients, synced to your team.' },
  { i: 'box', t: 'Inventory & orders', d: 'Stock, batches, dispatch and returns for D2C and retail.' },
  { i: 'chart', t: 'Owner dashboards', d: 'Sales, collections and operations at a glance — on your phone.' },
  { i: 'phone', t: 'Customer apps', d: 'Branded iOS and Android apps for buyers, members and guests.' },
  { i: 'shield', t: 'ERP & integrations', d: 'Accounting, GST, payments and the tools you already use, connected.' },
]

export default function Apps() {
  return (
    <>
      <section className="a-hero grain" aria-label="Apps, dashboards and ERP">
        <div className="wrap a-hero-grid">
          <div className="p-hero-copy">
            <span className="crumb">
              <a href="/">Home</a> / 05 ERP &amp; Apps
            </span>
            <SplitWords text="Software as considered as *your brand.*" className="display a-title" delay={1} />
            <motion.p className="lead" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.5, duration: 1 }}>
              Apps, dashboards and ERP for developers, brands and hotels — designed like a luxury product, engineered to run the
              business every day.
            </motion.p>
            <motion.div className="btn-row" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.7, duration: 1 }}>
              <a className="btn btn-primary" href="#contact" onClick={scrollToContact}>
                Scope your system <Arrow size={16} />
              </a>
            </motion.div>
          </div>
          <div className="a-stage" aria-label="Animated demo of a connected app and dashboard (demo data)">
            <Dashboard />
            <Connector />
            <PhoneApp />
            <div className="a-tag">
              <ConceptTag>Demo data · concept UI</ConceptTag>
            </div>
          </div>
        </div>
      </section>

      <section className="section" aria-labelledby="mod-title">
        <div className="wrap">
          <div className="section-head">
            <Reveal>
              <span className="eyebrow">Modules</span>
              <h2 id="mod-title" className="h2" style={{ marginTop: 18 }}>
                One connected system, <em>built around you.</em>
              </h2>
            </Reveal>
            <Reveal delay={0.1}>
              <p className="lead">Start with what hurts most — leads, bookings or stock — and grow it module by module.</p>
            </Reveal>
          </div>
          <div className="features">
            {modules.map((f, i) => (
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

      <section className="section champagne" aria-labelledby="ae-title">
        <div className="wrap split">
          <Reveal>
            <span className="eyebrow">Phone · tablet · desktop</span>
            <h2 id="ae-title" className="h2" style={{ marginTop: 18 }}>
              Every screen, <em>one source of truth.</em>
            </h2>
            <p className="lead" style={{ marginTop: 20 }}>
              Your sales team on the phone, your warehouse on a tablet, you on the dashboard — all looking at the same live data.
            </p>
            <ul className="ticks">
              <li>Designed in-house, so it looks like your brand</li>
              <li>Secure cloud hosting with role-based access</li>
              <li>Training, support and monthly improvements</li>
            </ul>
          </Reveal>
          <Reveal className="split-media" delay={0.1}>
            <img src={img('techgarden')} srcSet={srcSet('techgarden')} sizes="(max-width: 860px) 100vw, 50vw" alt="Concept: phone, tablet and desktop dashboard connected by a glowing gold line in a garden" loading="lazy" />
            <ConceptTag />
          </Reveal>
        </div>
      </section>
      <Contact defaultService="apps" />
      <NextService current="apps" />
    </>
  )
}
