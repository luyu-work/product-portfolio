import type { Controller } from './controller'
import { IDENTITY, zoomAt, type Point } from './geometry'

export function createTap({ el, state, settings, surface, close, local, bounded }: Controller) {
  let last = { time: 0, point: { x: 0, y: 0 } }

  return (point: Point, target: EventTarget | null) => {
    if (!el.image.contains(target as Node)) {
      if (!el.controls || settings.overlayCloses) close()
      return
    }
    const now = performance.now()
    const near = Math.hypot(point.x - last.point.x, point.y - last.point.y) < settings.doubleTapDistance
    const double = now - last.time < settings.doubleTap && near
    last = { time: double ? 0 : now, point }
    if (double) surface.settle(() => (state.zoom = state.zoom.s > 1 ? IDENTITY : bounded(zoomAt(state.zoom, local(point), settings.double))))
  }
}
