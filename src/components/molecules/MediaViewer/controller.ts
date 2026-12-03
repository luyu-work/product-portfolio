import { clamp } from '../../../lib/math'
import { clampZoom, toLayer, type Point, type Zoom } from './geometry'
import type { Settings } from './settings'
import type { Surface } from './surface'
import type { ViewerElements, ViewState } from './types'

export function createController(el: ViewerElements, state: ViewState, settings: Settings, surface: Surface, close: () => void) {
  const bounded = (zoom: Zoom) => clampZoom(zoom, state.box, state.frame, settings.max)
  return {
    el,
    state,
    settings,
    surface,
    close,
    bounded,
    local: (point: Point): Point => ({ x: point.x - state.box.left, y: point.y - state.box.top }),
    pointOf: (event: { clientX: number; clientY: number }) => toLayer(state.frame, event.clientX, event.clientY),
    limit: (s: number) => clamp(s, 1, settings.max),
    applyZoom(zoom: Zoom) {
      state.zoom = bounded(zoom)
      surface.paint()
    },
  }
}

export type Controller = ReturnType<typeof createController>
