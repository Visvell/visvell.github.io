import { useSyncExternalStore } from 'react'

// Tiny path router (real URLs like /3d-explorer, good for Google and Bing).
// The site is served from the domain root (GitHub user site or a custom domain).
const listeners = new Set()

function current() {
  const p = window.location.pathname.replace(/\/index\.html$/, '').replace(/\/+$/, '')
  return p || '/'
}

export function navigate(to, { replace = false } = {}) {
  const [path, hash] = to.split('#')
  if (path && path !== current()) {
    window.history[replace ? 'replaceState' : 'pushState']({}, '', to)
    listeners.forEach((l) => l())
  } else if (hash) {
    document.getElementById(hash)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    return
  }
  if (hash) {
    // wait for the new page to render, then scroll to the section
    setTimeout(() => document.getElementById(hash)?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 450)
  }
}

function subscribe(cb) {
  listeners.add(cb)
  window.addEventListener('popstate', cb)
  return () => {
    listeners.delete(cb)
    window.removeEventListener('popstate', cb)
  }
}

export function useRoute() {
  return useSyncExternalStore(subscribe, current, () => '/')
}

// Send clicks on internal links (href="/...") through the router instead of a full page load.
export function interceptLinks(e) {
  if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
  const a = e.target.closest?.('a[href]')
  if (!a || a.target === '_blank' || a.hasAttribute('download')) return
  const href = a.getAttribute('href')
  if (!href.startsWith('/') || href.startsWith('//')) return
  e.preventDefault()
  navigate(href)
}
