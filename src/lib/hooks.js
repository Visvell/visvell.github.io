import { useEffect, useRef, useState } from 'react'

// router lives in ./router.js (real paths for search engines)
export { useRoute } from './router'

// ---------- media queries ----------
function useMedia(query) {
  const get = () => window.matchMedia(query).matches
  const [match, setMatch] = useState(get)
  useEffect(() => {
    const mq = window.matchMedia(query)
    const on = () => setMatch(mq.matches)
    mq.addEventListener('change', on)
    return () => mq.removeEventListener('change', on)
  }, [query])
  return match
}
export const usePrefersReducedMotion = () => useMedia('(prefers-reduced-motion: reduce)')
export const useIsMobile = () => useMedia('(max-width: 760px)')

// ---------- in view (used to pause WebGL when offscreen) ----------
export function useInView(options = { rootMargin: '0px' }) {
  const ref = useRef(null)
  const [inView, setInView] = useState(true)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), options)
    io.observe(el)
    return () => io.disconnect()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  return [ref, inView]
}

// ---------- defer heavy work until the browser is idle ----------
export function useIdleReady(delay = 0) {
  const [ready, setReady] = useState(false)
  useEffect(() => {
    let id
    const t = setTimeout(() => {
      if ('requestIdleCallback' in window) id = window.requestIdleCallback(() => setReady(true), { timeout: 1200 })
      else setReady(true)
    }, delay)
    return () => {
      clearTimeout(t)
      if (id && 'cancelIdleCallback' in window) window.cancelIdleCallback(id)
    }
  }, [delay])
  return ready
}

// Very rough "can this device handle WebGL nicely" check.
export function canUseWebGL() {
  try {
    const c = document.createElement('canvas')
    return !!(c.getContext('webgl2') || c.getContext('webgl'))
  } catch {
    return false
  }
}
