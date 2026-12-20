// The five VISVELL fields. Each one opens its own page. Names follow the founder's sketch.
export const services = [
  {
    id: 'explorer',
    path: '/3d-explorer',
    no: '01',
    name: '3D Explorer',
    short: 'Walkthroughs · 2D & 3D plans · 360° tours',
    line: 'Walk through the residence before the first brick is laid.',
    world: 'world-villa',
    alt: 'Sunlit double-height luxury villa living room with travertine walls and gold details, rendered by VISVELL',
    seoTitle: '3D Walkthroughs & Architectural Visualization',
    seoDesc:
      'Photoreal 3D walkthroughs, interior and exterior renders, 2D and 3D floor plans and 360° virtual tours for luxury real estate developers and architects.',
    options: ['Interior walkthrough', 'Exterior walkthrough', '2D floor plans', '3D floor plans', '360° virtual tour', 'Still renders'],
  },
  {
    id: 'motion',
    path: '/visuals-and-motion',
    no: '02',
    name: 'Visuals & Motion',
    short: 'CGI films · AI video · product stills',
    line: 'Product films and stills that sell the feeling, not the spec sheet.',
    world: 'world-perfume',
    alt: 'Crystal perfume bottle with a gold cap in a water splash on travertine stone, CGI by VISVELL',
    seoTitle: 'CGI Product Films, AI Video & 3D Product Renders',
    seoDesc:
      'CGI product films, AI-assisted video and photoreal 3D stills for perfume, jewellery, fashion and D2C brands, made for ads, launches and social.',
    options: ['Product CGI film', 'Perfume or beauty film', 'Jewellery film', 'Product stills', 'AI video', 'Social reels'],
  },
  {
    id: 'brand',
    path: '/brand-design',
    no: '03',
    name: 'Brand Design',
    short: 'Identity · packaging · brand moments',
    line: 'Identity systems with a signature moment people remember.',
    world: 'world-flatlay',
    alt: 'Luxury brand stationery flat lay with white bag, gold wax seal, gold pen and terracotta cards on travertine',
    seoTitle: 'Luxury Brand Identity & Logo Design',
    seoDesc:
      'Logo and identity design, brand guidelines, packaging and animated brand moments for luxury, hospitality and lifestyle brands.',
    options: ['Logo & identity', 'Brand guidelines', 'Packaging', 'Logo animation', 'Social media kit', 'Stationery'],
  },
  {
    id: 'web',
    path: '/3d-web-platform',
    no: '04',
    name: '3D Web Platform',
    short: 'Immersive websites · 3D configurators',
    line: 'Websites that feel like stepping into the space.',
    world: 'world-screens',
    alt: 'Floating glass screens showing a modern villa with gold interface lines above a travertine plinth',
    seoTitle: 'Immersive 3D Websites & Web Experiences',
    seoDesc:
      'Fast, immersive 3D websites, real estate showcase platforms and product configurators built with WebGL for luxury brands.',
    options: ['Landing page', 'Full website', '3D product configurator', 'Real estate showcase site', 'E-commerce store'],
  },
  {
    id: 'apps',
    path: '/erp-and-apps',
    no: '05',
    name: 'ERP & Apps',
    short: 'ERP · dashboards · mobile apps',
    line: 'Software as considered as the brand it runs.',
    world: 'world-devices',
    alt: 'Tablet and phone floating above travertine showing terracotta and gold business dashboards',
    seoTitle: 'Custom ERP, Dashboards & Mobile App Development',
    seoDesc:
      'Custom ERP systems, CRM, live dashboards and iOS / Android apps designed with the same care as a luxury brand.',
    options: ['Mobile app', 'Custom ERP', 'CRM', 'Dashboard & reports', 'Booking or inventory system'],
  },
]

export const industries = [
  'Luxury real estate',
  'Architecture',
  'Interior design',
  'Fashion',
  'Perfume & beauty',
  'Jewellery',
  'Hospitality',
  'D2C brands',
]

// Owner's v2 imagery. Old image names used by the service pages map onto the new worlds.
const alias = {
  villa: 'world-villa',
  perfume: 'world-perfume',
  pavilion: 'world-flatlay',
  screens: 'world-screens',
  techgarden: 'world-devices',
}
const near = (w) => (w <= 800 ? 700 : w <= 1600 ? 1200 : 2000)

export function img(name, w = 1600) {
  return `/media/${alias[name] || name}-${near(w)}.webp`
}

export function srcSet(name) {
  const n = alias[name] || name
  return `/media/${n}-700.webp 700w, /media/${n}-1200.webp 1200w, /media/${n}-2000.webp 2000w`
}
