import { motion } from 'motion/react'
import { useId } from 'react'
import { site } from '../data/site'

// VISVELL logo. Default: the full emblem (ring + crossed V). `mark` = the V alone, for small sizes.
export function Emblem({ size = 34, ring = 'url(#vg)', v = 'currentColor', stroke = 3, title = 'VISVELL', tone = 'gold', mark = false }) {
  const id = useId().replace(/:/g, '')
  if (site.logo) {
    const src = (mark ? site.mark : site.logo).replace('{tone}', tone)
    return (
      <img
        src={src}
        width={size}
        height={mark ? Math.round(size * 0.89) : size}
        alt={title}
        style={{ objectFit: 'contain', display: 'block', flex: 'none' }}
      />
    )
  }
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" role="img" aria-label={title}>
      <defs>
        <linearGradient id={`vg${id}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#e9cf96" />
          <stop offset=".55" stopColor="#b8863f" />
          <stop offset="1" stopColor="#9C7A3C" />
        </linearGradient>
      </defs>
      <circle cx="32" cy="32" r="27" fill="none" stroke={ring === 'url(#vg)' ? `url(#vg${id})` : ring} strokeWidth={stroke} />
      <path
        d="M19 18 L32 47 L45 18"
        fill="none"
        stroke={v}
        strokeWidth={stroke + 1.6}
        strokeLinejoin="round"
        strokeLinecap="round"
      />
    </svg>
  )
}

export function Arrow({ size = 18, dir = 'right' }) {
  const rot = { right: 0, down: 90, left: 180, up: -90, ne: -45 }[dir]
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true" style={{ transform: `rotate(${rot}deg)` }}>
      <path d="M5 12h14M13 6l6 6-6 6" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

// Lucide-style line icons, kept inline to avoid another dependency.
const paths = {
  cube: 'M12 2 3 7v10l9 5 9-5V7l-9-5Zm0 0v20M3 7l9 5 9-5',
  film: 'M4 4h16v16H4zM8 4v16M16 4v16M4 8h4M4 12h4M4 16h4M16 8h4M16 12h4M16 16h4',
  spark: 'M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5 18 18M6 18l2.5-2.5M15.5 8.5 18 6',
  layers: 'M12 3 2 8l10 5 10-5-10-5ZM2 16l10 5 10-5M2 12l10 5 10-5',
  bolt: 'M13 2 4 14h7l-1 8 9-12h-7l1-8Z',
  search: 'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14ZM21 21l-4.5-4.5',
  phone: 'M7 2h10a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V3a1 1 0 0 1 1-1ZM11 18h2',
  chart: 'M3 3v18h18M7 15l4-4 3 3 5-6',
  users: 'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM22 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8',
  box: 'M21 8 12 3 3 8v8l9 5 9-5V8ZM3 8l9 5 9-5M12 13v8',
  calendar: 'M3 5h18v16H3zM3 10h18M8 3v4M16 3v4',
  shield: 'M12 2 4 5v6c0 5 3.5 9.5 8 11 4.5-1.5 8-6 8-11V5l-8-3Z',
  vr: 'M3 8h18v9h-6l-3-3-3 3H3zM7 12h.01M17 12h.01',
  palette: 'M12 3a9 9 0 1 0 0 18c1 0 1.5-.8 1.5-1.5 0-1.2-1-1.5-1-2.5s.8-1.5 2-1.5H17a4 4 0 0 0 4-4c0-4.7-4-8.5-9-8.5ZM7.5 12h.01M9.5 7.5h.01M14.5 7.5h.01',
  type: 'M4 7V4h16v3M9 20h6M12 4v16',
  globe: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18ZM3 12h18M12 3c2.5 2.5 3.8 5.5 3.8 9S14.5 18.5 12 21c-2.5-2.5-3.8-5.5-3.8-9S9.5 5.5 12 3Z',
  play: 'M7 4v16l13-8L7 4Z',
  pause: 'M7 4h3v16H7zM14 4h3v16h-3z',
  sound: 'M11 5 6 9H3v6h3l5 4V5ZM16 9a4 4 0 0 1 0 6M19 6a8 8 0 0 1 0 12',
  mute: 'M11 5 6 9H3v6h3l5 4V5ZM22 9l-6 6M16 9l6 6',
  replay: 'M3 12a9 9 0 1 0 3-6.7L3 8M3 3v5h5',
  menu: 'M4 7h16M4 12h16M4 17h16',
  close: 'M6 6l12 12M18 6 6 18',
  map: 'M9 4 3 6v14l6-2 6 2 6-2V4l-6 2-6-2ZM9 4v14M15 6v14',
}
export function Icon({ name, size = 22, stroke = 1.6 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d={paths[name]} stroke="currentColor" strokeWidth={stroke} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

// Fade + rise when scrolled into view.
export function Reveal({ children, delay = 0, y = 28, as = 'div', className, style }) {
  const M = motion[as]
  return (
    <M
      className={className}
      style={style}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.9, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </M>
  )
}

// Headline whose words rise out of a mask, one after another.
export function SplitWords({ text, className, delay = 0, as = 'h1', stagger = 0.06, id, style }) {
  const Tag = as
  // supports *word* for the italic serif accent
  const parts = text.split(/(\*[^*]+\*)/g).filter(Boolean)
  let i = 0
  return (
    <Tag id={id} style={style} className={className} aria-label={text.replace(/\*/g, '')}>
      {parts.map((part, pi) => {
        const accent = part.startsWith('*')
        const words = part.replace(/\*/g, '').split(' ').filter(Boolean)
        return words.map((w, wi) => {
          const idx = i++
          const content = accent ? <em>{w}</em> : w
          return (
            <span
              key={`${pi}-${wi}`}
              aria-hidden="true"
              style={{ display: 'inline-block', overflow: 'hidden', verticalAlign: 'top', paddingBottom: '0.08em' }}
            >
              <motion.span
                style={{ display: 'inline-block' }}
                initial={{ y: '110%' }}
                animate={{ y: '0%' }}
                transition={{ duration: 1.05, delay: delay + idx * stagger, ease: [0.22, 1, 0.36, 1] }}
              >
                {content}
              </motion.span>
              {'\u00A0'}
            </span>
          )
        })
      })}
    </Tag>
  )
}

export function ConceptTag({ children = 'Concept work' }) {
  return (
    <span className="concept-tag">
      <span style={{ width: 6, height: 6, borderRadius: 9, background: 'var(--gold)' }} />
      {children}
    </span>
  )
}
