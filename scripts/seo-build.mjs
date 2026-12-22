// Runs after `vite build`. Makes the site findable by Google, Bing and AI assistants:
// - one real HTML file per page (dist/3d-explorer/index.html, ...) with its own title, description, canonical and schema
// - 404.html (GitHub Pages shows it for unknown addresses; the app then shows its "not found" page)
// - sitemap.xml, robots.txt, llms.txt, site.webmanifest, og-image.jpg, .nojekyll, CNAME (only when a custom domain is set)
// The live address comes from .env (VITE_SITE_URL). Change it there for a custom domain, then rebuild.
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'
import { services } from '../src/data/services.js'
import { faqs } from '../src/data/faq.js'
import { site } from '../src/data/site.js'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const dist = join(root, 'dist')
const env = existsSync(join(root, '.env')) ? readFileSync(join(root, '.env'), 'utf8') : ''
const SITE = (process.env.VITE_SITE_URL || (env.match(/^VITE_SITE_URL=(.+)$/m) || [])[1] || site.url).trim().replace(/\/+$/, '')
const today = new Date().toISOString().slice(0, 10)

const esc = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')
let base = readFileSync(join(dist, 'index.html'), 'utf8')

// contact details in the schema always follow src/data/site.js
base = base.replaceAll('"email": "visvellstudio@gmail.com"', `"email": "${site.email}"`).replaceAll('"telephone": "+91 74159 81661"', `"telephone": "${site.phone}"`)

// Security policy: the browser may only load code, fonts and media from this site.
// The form service is allowed only when formEndpoint is set in src/data/site.js.
const formOrigin = site.formEndpoint ? ` ${new URL(site.formEndpoint).origin}` : ''
const csp = [
  "default-src 'self'",
  "script-src 'self'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self' data:",
  "media-src 'self'",
  `connect-src 'self' data: blob:${formOrigin}`,
  "worker-src 'self' blob:",
  "object-src 'none'",
  "base-uri 'self'",
  `form-action 'self'${formOrigin}`,
].join('; ')
base = base.replace('<meta charset="UTF-8" />', `<meta charset="UTF-8" />\n    <meta http-equiv="Content-Security-Policy" content="${csp}" />\n    <meta name="referrer" content="strict-origin-when-cross-origin" />`)

const faqSchema = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: faqs.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
}

// Home only: a static first frame of the hero (photo + headline) that paints before the app's JavaScript runs.
// React replaces it the moment it starts, so phones see the site almost instantly.
const bootHero = `<style>.boot{position:fixed;inset:0;overflow:hidden;background:#f3ede4;font-family:'Playfair Display',Georgia,serif}.boot img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:69% 45%}.boot:after{content:'';position:absolute;inset:0;background:linear-gradient(90deg,rgba(255,254,251,.9),rgba(255,254,251,.6) 30%,rgba(255,254,251,0) 56%)}.boot div{position:relative;z-index:1;padding:0 clamp(20px,4vw,56px);margin-top:34vh;max-width:760px}.boot p{margin:0 0 22px;font:500 13px Inter,Arial,sans-serif;letter-spacing:.24em;text-transform:uppercase;color:#8a6326}.boot .h{margin:0;font-weight:500;font-size:clamp(42px,5.8vw,92px);line-height:1.04;color:#1f1a17}.boot .h span{display:block;color:#a8792f;font-weight:600}@media (max-aspect-ratio:4/5){.boot img{top:auto;height:78%;object-position:66% 100%}.boot:after{background:linear-gradient(180deg,rgba(255,254,251,1) 0,rgba(255,254,251,.85) 38%,rgba(255,254,251,0) 55%)}.boot div{margin-top:104px}.boot .h{font-size:clamp(38px,11vw,52px)}.boot p{font-size:10.5px;letter-spacing:.16em}}</style><div class="boot" aria-hidden="true"><img src="/media/portal-1600.webp" srcset="/media/portal-900.webp 900w, /media/portal-1600.webp 1600w, /media/portal-2400.webp 2400w" sizes="(max-aspect-ratio: 4/5) 150vw, 140vw" alt="" fetchpriority="high"><div><p>— ${site.tagline} —</p><div class="h">Your vision,<span>Visualized in Perfection.</span></div></div></div>`
let shell = ''

function page({ path, title, desc, schema, body }) {
  const url = `${SITE}${path}`
  let html = base
    .replace(/<title>[^<]*<\/title>/, `<title>${esc(title)}</title>`)
    .replace(/(<meta\s+name="description"\s+content=")[^"]*(")/, `$1${esc(desc)}$2`)
    .replace(/(<link rel="canonical" href=")[^"]*(")/, `$1${url}$2`)
    .replace(/(<meta property="og:url" content=")[^"]*(")/, `$1${url}$2`)
    .replace(/(<meta property="og:title" content=")[^"]*(")/, `$1${esc(title)}$2`)
    .replace(/(<meta property="og:description" content=")[^"]*(")/, `$1${esc(desc)}$2`)
    .replace(/(<meta name="twitter:title" content=")[^"]*(")/, `$1${esc(title)}$2`)
    .replace(/(<meta name="twitter:description" content=")[^"]*(")/, `$1${esc(desc)}$2`)
  if (schema) html = html.replace('</head>', `    <script type="application/ld+json">${JSON.stringify(schema)}</script>\n  </head>`)
  // readable text for crawlers and AI tools before the app starts (replaced by the app on load)
  if (body) html = html.replace('<div id="root"></div>', `<div id="root">${shell}<div style="position:absolute;left:-9999px">${body}</div></div>`)
  return html
}

const servicesList = services.map((s) => `<li><a href="/${s.path.slice(1)}/">${s.name}</a>: ${esc(s.seoDesc)}</li>`).join('')

// home (with the static first frame)
shell = bootHero
writeFileSync(
  join(dist, 'index.html'),
  page({
    path: '/',
    title: 'VISVELL | 3D Visualization, CGI Films & Luxury Brand Studio',
    desc: "VISVELL designs worlds before they exist: hyper-realistic 3D walkthroughs, CGI product films, luxury brand design, immersive 3D websites and custom ERP & apps for the world's finest brands.",
    schema: faqSchema,
    body: `<h1>Your vision, Visualized in Perfection.</h1><p>${site.tagline}. Let audiences experience your space before it exists. We craft hyper-realistic digital environments, CGI films, and interactive platforms for the world's finest brands.</p><ul>${servicesList}</ul>${faqs.map((f) => `<h3>${esc(f.q)}</h3><p>${esc(f.a)}</p>`).join('')}<p>Founder: ${site.founder.name}, ${site.founder.role}. Contact: ${site.email}</p>`,
  }),
)

shell = ''
// one file per service page
for (const s of services) {
  const dir = join(dist, s.path.slice(1))
  mkdirSync(dir, { recursive: true })
  const url = `${SITE}${s.path}/`
  const schema = {
    '@context': 'https://schema.org',
    '@graph': [
      { '@type': 'Service', name: s.name, serviceType: s.seoTitle, description: s.seoDesc, url, provider: { '@id': `${SITE}/#organization` }, areaServed: 'Worldwide', image: `${SITE}/media/${s.world}-1200.webp` },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE}/` },
          { '@type': 'ListItem', position: 2, name: s.name, item: url },
        ],
      },
    ],
  }
  writeFileSync(
    join(dir, 'index.html'),
    page({
      path: `${s.path}/`,
      title: `${s.seoTitle} | VISVELL ${s.name}`,
      desc: s.seoDesc,
      schema,
      body: `<h1>${s.name}: ${esc(s.seoTitle)}</h1><p>${esc(s.seoDesc)}</p><p>${esc(s.line)}</p><ul>${s.options.map((o) => `<li>${esc(o)}</li>`).join('')}</ul>`,
    }),
  )
}

// 404: same app, "not found" page, never indexed
writeFileSync(
  join(dist, '404.html'),
  page({ path: '/404', title: 'Page not found | VISVELL', desc: 'This page does not exist.' }).replace(
    '<meta name="robots" content="index, follow, max-image-preview:large" />',
    '<meta name="robots" content="noindex" />',
  ),
)

// sitemap + robots
const urls = ['/', ...services.map((s) => `${s.path}/`)]
writeFileSync(
  join(dist, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls
    .map((u) => `  <url><loc>${SITE}${u}</loc><lastmod>${today}</lastmod><priority>${u === '/' ? '1.0' : '0.8'}</priority></url>`)
    .join('\n')}\n</urlset>\n`,
)
writeFileSync(join(dist, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\n`)

// llms.txt: a plain summary for AI assistants (ChatGPT, Claude, Perplexity, Gemini)
writeFileSync(
  join(dist, 'llms.txt'),
  `# VISVELL\n\n> ${site.tagline}. VISVELL is a creative studio that creates hyper-realistic 3D visualization, CGI films, brand design, immersive 3D websites and custom software for luxury real estate, architecture, interior design, fashion, perfume and beauty, jewellery, hospitality and D2C brands. Based in India, working worldwide. Founded by ${site.founder.name} (${site.founder.role}).\n\n## Services\n\n${services
    .map((s) => `- [${s.name}](${SITE}${s.path}/): ${s.seoDesc}`)
    .join('\n')}\n\n## Common questions\n\n${faqs.map((f) => `- ${f.q} ${f.a}`).join('\n')}\n\n## Contact\n\n- Email: ${site.email}\n- Phone: ${site.phone}\n- Start a project: ${SITE}/#contact\n`,
)

writeFileSync(
  join(dist, 'site.webmanifest'),
  JSON.stringify(
    {
      name: 'VISVELL',
      short_name: 'VISVELL',
      description: site.tagline,
      start_url: '/',
      display: 'standalone',
      background_color: '#FFFEFB',
      theme_color: '#FFFEFB',
      icons: [
        { src: '/icon-192.png', sizes: '192x192', type: 'image/png' },
        { src: '/icon-512.png', sizes: '512x512', type: 'image/png' },
      ],
    },
    null,
    2,
  ),
)

// social preview image: portal photo + logo
const logo = await sharp(join(root, 'public/brand/visvell-emblem-gold.png')).resize(150, 150).png().toBuffer()
await sharp(join(root, 'public/og-base.jpg'))
  .composite([
    { input: Buffer.from('<svg width="1200" height="630"><defs><linearGradient id="g" x1="0" x2="1"><stop offset="0" stop-color="#fffefb" stop-opacity=".92"/><stop offset=".55" stop-color="#fffefb" stop-opacity="0"/></linearGradient></defs><rect width="1200" height="630" fill="url(#g)"/><text x="72" y="330" font-family="Georgia, serif" font-size="58" fill="#1f1a17">Your vision,</text><text x="72" y="400" font-family="Georgia, serif" font-style="italic" font-size="58" fill="#8a6326">Visualized in Perfection.</text><text x="76" y="470" font-family="Arial, sans-serif" font-size="16" letter-spacing="3.5" fill="#8a6326">DESIGNING WORLDS BEFORE THEY EXIST</text></svg>'), top: 0, left: 0 },
    { input: logo, top: 72, left: 66 },
  ])
  .jpeg({ quality: 84, mozjpeg: true })
  .toFile(join(dist, 'og-image.jpg'))

writeFileSync(join(dist, '.nojekyll'), '')
const host = new URL(SITE).hostname
if (!host.endsWith('github.io')) writeFileSync(join(dist, 'CNAME'), `${host}\n`)

console.log(`SEO files written for ${SITE}: ${urls.length} pages, sitemap, robots, llms.txt, 404, og-image`)
