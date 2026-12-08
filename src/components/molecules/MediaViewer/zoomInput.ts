import { combine, listen } from '../../../lib/dom'
import { wheelUnit } from '../../../lib/wheel'
import type { Controller } from './controller'
import { zoomAt } from './geometry'

type GestureEvent = UIEvent & { scale: number; clientX: number; clientY: number }

export function attachZoomInput({ el, state, settings, local, pointOf, limit, applyZoom, inertia }: Controller, busy: () => boolean) {
  let gestureStart = 1

  function wheel(event: WheelEvent) {
    event.preventDefault()
    if (state.closing || busy()) return
    inertia.stop()
    const unit = wheelUnit(event)
    const { zoom } = state
    if (event.ctrlKey) applyZoom(zoomAt(zoom, local(pointOf(event)), limit(zoom.s * Math.exp(-event.deltaY * unit * settings.wheel))))
    else if (zoom.s > 1) applyZoom({ ...zoom, x: zoom.x - event.deltaX * unit, y: zoom.y - event.deltaY * unit })
  }

  function gesturestart(event: Event) {
    event.preventDefault()
    inertia.stop()
    gestureStart = state.zoom.s
  }

  function gesturechange(event: GestureEvent) {
    event.preventDefault()
    if (state.closing || busy()) return
    applyZoom(zoomAt(state.zoom, local(pointOf(event)), limit(gestureStart * event.scale)))
  }

  return combine(listen(el.layer, { wheel }, { passive: false }), listen(el.layer, { gesturestart, gesturechange }))
}
