// Geometry of the portal photo (public/media/portal-*.webp, 2720 x 1530).
// The glowing inner ring: centre and radius as fractions of the photo.
export const PORTAL = { aspect: 2720 / 1530, u: 0.692, v: 0.447, r: 0.152 }

/*
  Where the portal photo sits on screen at scroll 0, in CSS px of the viewport.
  Desktop / tablet: the photo covers the screen, the ring kept on the right third.
  Phone (portrait): the photo is shown smaller, anchored to the bottom, so the
  whole ring fits on screen below the headline; its top edge fades into the sky colour.
*/
export function portalLayout(W, H) {
  const { aspect, u, v, r } = PORTAL
  const phone = W / H < 0.8
  let iw
  let ih
  let offX
  let offY
  if (phone) {
    iw = (W * 0.7) / (2 * r)
    ih = iw / aspect
    offX = u * iw - W * 0.6
    offY = -(H - ih) // image bottom on the screen bottom
  } else {
    if (W / H > aspect) {
      iw = W
      ih = W / aspect
    } else {
      ih = H
      iw = H * aspect
    }
    offX = Math.min(Math.max(u * iw - W * 0.66, 0), iw - W)
    offY = (ih - H) * 0.42
  }
  const cx = u * iw - offX
  const cy = v * ih - offY
  const r0 = r * iw
  return { W, H, phone, iw, ih, offX, offY, cx, cy, r0, ox: u * iw, oy: v * ih }
}
