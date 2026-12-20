import { lazy, Suspense, useEffect, useLayoutEffect, useRef } from 'react'
import { MotionConfig } from 'motion/react'
import { usePrefersReducedMotion } from './lib/hooks'
import { interceptLinks, navigate, useRoute } from './lib/router'
import { Curtain, Footer, Nav } from './components/layout'
import { services } from './data/services'
import { site } from './data/site'
// Home is part of the first download (no extra round trip before the hero shows)
import Home from './pages/Home'

// Every page is its own chunk, so the 3D code only loads where it is used.
const pages = {
  '/': Home,
  '/3d-explorer': lazy(() => import('./pages/Walkthroughs')),
  '/visuals-and-motion': lazy(() => import('./pages/VideoImage')),
  '/brand-design': lazy(() => import('./pages/Brand')),
  '/3d-web-platform': lazy(() => import('./pages/Websites')),
  '/erp-and-apps': lazy(() => import('./pages/Apps')),
}
const NotFound = lazy(() => import('./pages/NotFound'))

// Old addresses from the first version keep working.
const legacy = {
  '#/walkthroughs': '/3d-explorer',
  '#/video': '/visuals-and-motion',
  '#/brand': '/brand-design',
  '#/websites': '/3d-web-platform',
  '#/apps': '/erp-and-apps',
}

const darkHeroRoutes = new Set(['/visuals-and-motion'])
const HOME_TITLE = `VISVELL | 3D Visualization, CGI Films & Luxury Brand Studio`

export default function App() {
  const route = useRoute()
  const reduced = usePrefersReducedMotion()
  const Page = pages[route] || NotFound
  const firstRoute = useRef(route)
  const showCurtain = !reduced && route !== firstRoute.current

  useEffect(() => {
    const to = legacy[window.location.hash]
    if (to) navigate(to, { replace: true })
    document.addEventListener('click', interceptLinks)
    return () => document.removeEventListener('click', interceptLinks)
  }, [])

  useLayoutEffect(() => {
    if (!window.location.hash) window.scrollTo(0, 0)
  }, [route])

  useEffect(() => {
    const svc = services.find((s) => s.path === route)
    document.title = svc ? `${svc.seoTitle} | VISVELL` : pages[route] ? HOME_TITLE : 'Page not found | VISVELL'
    const desc = document.querySelector('meta[name="description"]')
    if (desc && svc) desc.setAttribute('content', svc.seoDesc)
    const canon = document.querySelector('link[rel="canonical"]')
    if (canon) canon.setAttribute('href', `${site.url}${route === '/' ? '/' : `${route}/`}`)
  }, [route])

  return (
    <MotionConfig reducedMotion="user">
      <a href="#main" className="sr-only skip" onClick={(e) => (e.preventDefault(), document.getElementById('main')?.focus())}>
        Skip to content
      </a>
      <Nav route={route} dark={darkHeroRoutes.has(route)} />
      <main id="main" tabIndex={-1} key={route} style={{ outline: 'none' }}>
        <Suspense fallback={<div className="page-loader" />}>
          <Page />
        </Suspense>
      </main>
      <Footer />
      {showCurtain && <Curtain key={`curtain${route}`} route={route} />}
    </MotionConfig>
  )
}
