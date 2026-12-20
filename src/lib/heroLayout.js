import { useLayoutEffect, useState } from 'react'

// Size of the hero background photo (public/media/hero-alcove-*.webp).
const IMG_ASPECT = 2000 / 1125

/*
  Where the 3D emblem sits on top of the alcove photo.
  The photo is drawn with object-fit: cover, so we repeat the cover maths here
  and pin the emblem to a point of the photo (in front of the arch niche),
  in CSS pixels of the hero box. The 3D scene and the static fallback both use it.
*/
export function heroLayout(w, h) {
  const mobile = w / h < 0.95
  const posX = mobile ? 0.84 : 0.72
  const posY = 0.5
  let iw
  let ih
  if (w / h > IMG_ASPECT) {
    iw = w
    ih = w / IMG_ASPECT
  } else {
    ih = h
    iw = h * IMG_ASPECT
  }
  const offX = (iw - w) * posX
  const offY = (ih - h) * posY
  const map = (u, v) => [u * iw - offX, v * ih - offY]

  let cx
  let cy
  let d
  if (mobile) {
    d = Math.min(w * 0.5, h * 0.24)
    cx = w * 0.5
    cy = 74 + d / 2
  } else {
    ;[cx, cy] = map(0.728, 0.385)
    d = Math.min(iw * 0.25, w * 0.3, h * 0.46)
  }
  return { mobile, posX, posY, cx, cy, d, w, h }
}

export function useHeroLayout(ref) {
  const [layout, setLayout] = useState(() =>
    typeof window === 'undefined' ? heroLayout(1440, 900) : heroLayout(window.innerWidth, window.innerHeight),
  )
  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    const update = () => setLayout(heroLayout(el.clientWidth, el.clientHeight))
    update()
    const ro = new ResizeObserver(update)
    ro.observe(el)
    return () => ro.disconnect()
  }, [ref])
  return layout
}
