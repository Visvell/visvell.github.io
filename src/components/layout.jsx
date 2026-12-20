import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { services } from '../data/services'
import { site } from '../data/site'
import { Arrow, Emblem, Icon } from './ui'
import { Brief } from './Brief'

export function Nav({ route, dark = false }) {
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 40)
    on()
    window.addEventListener('scroll', on, { passive: true })
    return () => window.removeEventListener('scroll', on)
  }, [])
  useEffect(() => setOpen(false), [route])
  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : ''
    const esc = (e) => e.key === 'Escape' && setOpen(false)
    window.addEventListener('keydown', esc)
    return () => window.removeEventListener('keydown', esc)
  }, [open])
  const closeMenu = () => setOpen(false)

  const light = dark && !scrolled
  return (
    <>
      <header className={`nav ${scrolled ? "scrolled" : ""} ${dark ? "on-dark" : ""} ${open ? "menu-open" : ""}`}>
        <a href="/" className="brand-mark" aria-label="VISVELL, home">
          <Emblem size={30} mark tone={light ? 'ivory' : 'gold'} title="" />
          <span>VISVELL</span>
        </a>
        <nav aria-label="Services">
          <ul className="nav-links">
            {services.map((s) => (
              <li key={s.id}>
                <a href={s.path} aria-current={route === s.path ? 'page' : undefined}>
                  {s.name}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <a href="#contact" className="btn btn-primary nav-cta" onClick={scrollToContact}>
          Start a Project <Arrow size={16} />
        </a>
        <button className="menu-btn" aria-label={open ? 'Close menu' : 'Open menu'} aria-expanded={open} onClick={() => (open ? closeMenu() : setOpen(true))}>
          <Icon name={open ? 'close' : 'menu'} />
        </button>
      </header>
      <AnimatePresence>
        {open && (
          <motion.div
            className="mobile-menu"
            initial={{ clipPath: 'inset(0 0 100% 0)' }}
            animate={{ clipPath: 'inset(0 0 0% 0)' }}
            exit={{ clipPath: 'inset(0 0 100% 0)' }}
            transition={{ duration: 0.55, ease: [0.65, 0, 0.35, 1] }}
            onClick={(e) => e.target.closest('a') && setOpen(false)}
          >
            <div className="mobile-menu-top">
              <a href="/" className="brand-mark" aria-label="VISVELL, home">
                <Emblem size={30} mark tone="gold" title="" />
                <span>VISVELL</span>
              </a>
              <button className="menu-close" aria-label="Close menu" onClick={closeMenu}>
                <Icon name="close" />
                <span>Close</span>
              </button>
            </div>
            <a className="big" href="/">
              <span>00</span>Home
            </a>
            {services.map((s) => (
              <a className="big" key={s.id} href={s.path}>
                <span>{s.no}</span>
                {s.name}
              </a>
            ))}
            <a
              href="#contact"
              className="btn btn-primary"
              style={{ marginTop: 24, alignSelf: 'flex-start' }}
              onClick={(e) => {
                setOpen(false)
                scrollToContact(e)
              }}
            >
              Start a Project <Arrow size={16} />
            </a>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}

export function scrollToContact(e) {
  e?.preventDefault()
  document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
}

// Full-screen title card that plays when a page opens, like a film slate.
export function Curtain({ route }) {
  const svc = services.find((s) => s.path === route)
  const title = svc ? svc.name : 'VISVELL'
  const no = svc ? `${svc.no} / 05` : site.tagline
  return (
    <motion.div
      className="curtain"
      aria-hidden="true"
      initial={{ clipPath: 'inset(0% 0 0% 0)' }}
      animate={{ clipPath: 'inset(0% 0 100% 0)' }}
      transition={{ duration: 0.9, delay: svc ? 0.7 : 1.05, ease: [0.65, 0, 0.35, 1] }}
    >
      <motion.div
        className="curtain-inner"
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: [0, 1, 1, 0], y: [16, 0, 0, -16] }}
        transition={{ duration: svc ? 1.35 : 1.7, times: [0, 0.3, 0.7, 1], ease: 'easeOut' }}
      >
        {!svc && <Emblem size={84} tone="metallic" />}
        <div className="curtain-no">{no}</div>
        <div className="curtain-title">{title}</div>
        <motion.div className="curtain-line" initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }} />
      </motion.div>
    </motion.div>
  )
}

export function NextService({ current }) {
  const i = services.findIndex((s) => s.id === current)
  const next = services[(i + 1) % services.length]
  return (
    <div className="wrap">
      <a href={next.path} className="next-svc">
        <div>
          <div className="label">Next world · {next.no}</div>
          <div className="big">{next.name}</div>
          <p className="muted" style={{ margin: '12px 0 0' }}>
            {next.line}
          </p>
        </div>
        <span className="btn btn-ghost" aria-hidden="true" style={{ width: 64, height: 64, padding: 0 }}>
          <Arrow size={22} />
        </span>
      </a>
    </div>
  )
}

// The project brief (kept under the old name so every page can drop it in).
export function Contact({ defaultService = '' }) {
  return <Brief defaultService={defaultService} />
}

export function Footer() {
  return (
    <footer className="footer">
      <div className="wrap">
        <div className="footer-grid">
          <div>
            <a href="/" className="brand-mark" style={{ color: 'var(--cream)' }}>
              <Emblem size={44} tone="ivory" title="" />
              <span>VISVELL</span>
            </a>
            <p style={{ maxWidth: 400, marginTop: 20 }}>
              {site.tagline}. Hyper-realistic 3D, CGI films, brand design and interactive platforms for the world&rsquo;s
              finest brands.
            </p>
            <p style={{ fontSize: 13 }}>{site.city}</p>
          </div>
          <div>
            <h2 className="footer-h">Fields</h2>
            <ul>
              {services.map((s) => (
                <li key={s.id}>
                  <a href={s.path}>{s.name}</a>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h2 className="footer-h">Contact</h2>
            <ul>
              <li>
                <a href={`mailto:${site.email}`}>{site.email}</a>
              </li>
              {site.phone && (
                <li>
                  <a href={`tel:${site.phone.replace(/\s/g, '')}`}>{site.phone}</a>
                </li>
              )}
              {site.whatsapp && (
                <li>
                  <a href={`https://wa.me/${site.whatsapp}`} target="_blank" rel="noreferrer">
                    WhatsApp
                  </a>
                </li>
              )}
              {site.instagram && (
                <li>
                  <a href={site.instagram} target="_blank" rel="noreferrer">
                    Instagram
                  </a>
                </li>
              )}
              <li>
                <a href="/#contact">Start a Project</a>
              </li>
            </ul>
          </div>
        </div>
        <div className="footer-word" aria-hidden="true">
          VISVELL
        </div>
        <div className="footer-base">
          <span>© {new Date().getFullYear()} VISVELL. All rights reserved.</span>
          <span>Visuals shown are VISVELL concept work.</span>
        </div>
      </div>
    </footer>
  )
}
