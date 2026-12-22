// One place for the studio's details. Used by the pages, the brief form, the footer and the SEO files.
// Real contact details from the founder (2026-12-20).
export const site = {
  name: 'VISVELL',
  tagline: 'Designing Worlds Before They Exist',
  // Live address: set in the .env file (VITE_SITE_URL).
  url: (import.meta.env && import.meta.env.VITE_SITE_URL) || 'https://visvell.github.io',
  // Clean vector logo (scripts/make-logo-svg.mjs). {tone} = gold | metallic | ivory | brown | ink
  logo: '/brand/visvell-emblem-{tone}.svg',
  mark: '/brand/visvell-mark-{tone}.svg',
  email: 'visvellstudio@gmail.com',
  phone: '+91 74159 81661',
  whatsapp: '917415981661', // e.g. '919999999999' (country code, no +). Leave empty to hide.
  instagram: '', // e.g. 'https://instagram.com/visvell'
  city: 'India · working worldwide',
  // Optional: a form service URL (e.g. https://formspree.io/f/xxxx) so briefs arrive without the visitor's email app.
  formEndpoint: 'https://formspree.io/f/xqpbgang',
  founder: { name: 'Ritik Mehra', role: 'Founder & Creative Director' },
}
