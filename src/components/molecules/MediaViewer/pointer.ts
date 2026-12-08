import { combine, listen } from '../../../lib/dom'
import type { Controller } from './controller'
import { IDENTITY, type Point } from './geometry'
import { createSwipe } from './swipe'
import { createTap } from './tap'

type Mode = 'idle' | 'tap' | 'swipe' | 'pan' | 'pinch' | 'ignore'

const distanceOf = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y)
const midOf = (a: Point, b: Point) => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 })

export function attachPointer(controller: Controller) {
  const { el, state, settings, surface, local, pointOf, limit, applyZoom, inertia } = controller
  const tap = createTap(controller)
  const swipe = createSwipe(controller)
  const pointers = new Map<number, Point>()
  let mode: Mode = 'idle'
  let tainted = false
  let pinched = 0
  let start = { point: { x: 0, y: 0 }, zoom: IDENTITY, distance: 1, mid: { x: 0, y: 0 } }
  let downTarget: EventTarget | null = null

  function begin() {
    const [a, b] = [...pointers.values()]
    if (b) {
      if (state.drag) surface.settle(() => (state.drag = 0))
      mode = 'pinch'
      pinched = Infinity
      start = { ...start, zoom: state.zoom, distance: distanceOf(a, b) || 1, mid: local(midOf(a, b)) }
    } else if (a) {
      start = { ...start, point: a, zoom: state.zoom }
      mode = tainted ? (state.zoom.s > 1 ? 'pan' : 'ignore') : 'tap'
      swipe.begin()
      inertia.begin(a)
      if (pinched) pinched = performance.now()
    }
  }

  function pinch() {
    const [a, b] = [...pointers.values()]
    const mid = local(midOf(a, b))
    const s = limit((start.zoom.s * distanceOf(a, b)) / start.distance)
    const ratio = s / start.zoom.s
    applyZoom({ s, x: mid.x - (start.mid.x - start.zoom.x) * ratio, y: mid.y - (start.mid.y - start.zoom.y) * ratio })
  }

  function down(event: PointerEvent) {
    const target = event.target as Element
    if (state.closing || document.fullscreenElement || target.closest('button') || el.controls?.contains(target)) return
    if (event.pointerType === 'mouse' && event.button !== 0) return
    try {
      el.layer.setPointerCapture(event.pointerId)
    } catch {}
    pointers.set(event.pointerId, pointOf(event))
    if (pointers.size > 1) tainted = true
    else {
      downTarget = event.target
      if (inertia.stop()) tainted = true
    }
    begin()
  }

  function move(event: PointerEvent) {
    if (!pointers.has(event.pointerId)) return
    const point = pointOf(event)
    pointers.set(event.pointerId, point)
    if (pointers.size === 1) inertia.track(point)
    const dx = point.x - start.point.x
    const dy = point.y - start.point.y

    if (mode === 'tap' && Math.hypot(dx, dy) > settings.slop) mode = state.zoom.s > 1 ? 'pan' : Math.abs(dy) > Math.abs(dx) ? 'swipe' : 'ignore'
    if (mode === 'swipe') swipe.move(dy)
    else if (mode === 'pan') applyZoom({ ...start.zoom, x: start.zoom.x + dx, y: start.zoom.y + dy })
    else if (mode === 'pinch' && pointers.size >= 2) pinch()
  }

  function up(event: PointerEvent) {
    if (!pointers.delete(event.pointerId)) return
    if (pointers.size) return begin()
    const glides = mode === 'pan' && event.type === 'pointerup' && el.image instanceof HTMLImageElement
    if (glides && (!pinched || performance.now() - pinched > settings.velocityWindow)) inertia.release()
    if (mode === 'swipe') swipe.release()
    else if (mode === 'tap' && event.type === 'pointerup') tap(pointOf(event), downTarget)
    mode = 'idle'
    tainted = false
    pinched = 0
  }

  function guard(event: Event) {
    if (!document.fullscreenElement && !(event.target as Element).closest('button')) event.preventDefault()
  }

  return {
    busy: () => pointers.size > 0,
    detach: combine(
      listen(el.layer, { pointerdown: down, pointermove: move, pointerup: up, pointercancel: up }),
      listen(el.layer, { touchend: guard }, { passive: false }),
      el.controls ? listen(el.controls, { touchstart: guard }, { passive: false }) : () => {},
    ),
  }
}
