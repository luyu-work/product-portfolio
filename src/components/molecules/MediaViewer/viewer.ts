import { combine, listen } from '../../../lib/dom'
import { createController } from './controller'
import { createFlight } from './flight'
import { fit, IDENTITY, readFrame } from './geometry'
import { attachKeyboard } from './keyboard'
import { attachPointer } from './pointer'
import { readSettings } from './settings'
import { createPath } from './shots'
import { createSurface } from './surface'
import type { ViewerElements, ViewerOptions, ViewState } from './types'
import { attachZoomInput } from './zoomInput'

export function createViewer(el: ViewerElements, options: ViewerOptions) {
  const { source, natural, crop, rounded, settling, onOpened, onClosing, onClosed } = options
  const settings = readSettings()
  const sourceRadius = parseFloat(getComputedStyle(source).borderTopLeftRadius) || 0
  const radius = rounded ? settings.radius : sourceRadius
  const frame = readFrame()
  const state: ViewState = { frame, box: fit(natural, frame, settings.inset, crop), zoom: IDENTITY, drag: 0, closing: false }
  const surface = createSurface(el, state, settings, options, radius)
  const flight = createFlight(el, state, surface, options)
  const path = createPath({ source, state, settings, surface, radius, sourceRadius })

  function open() {
    surface.layout()
    surface.paint()
    source.style.visibility = 'hidden'
    flight
      .play(flight.run(path(true)), true)
      .then((animations) => {
        if (state.closing) return
        flight.land(animations)
        onOpened?.()
      })
      .catch(() => {})
  }

  function handOff() {
    source.style.visibility = ''
    if (el.image instanceof HTMLImageElement) return
    return el.layer.animate([{ opacity: 1 }, { opacity: 0 }], { duration: settings.handoff, fill: 'forwards' }).finished
  }

  function close() {
    if (state.closing) return
    state.closing = true
    const revealed = onClosing?.()
    source.style.visibility = 'hidden'
    el.layer.classList.remove(settling)
    el.layer.style.pointerEvents = 'none'
    flight
      .play(flight.run(path(false)))
      .then(() => revealed)
      .then(handOff)
      .then(() => {
        el.layer.style.visibility = 'hidden'
        onClosed()
      })
      .catch(() => {})
  }

  function resize() {
    if (state.closing) return
    controller.inertia.stop()
    surface.layout()
    Object.assign(state, { zoom: IDENTITY, drag: 0 })
    surface.paint()
  }

  const controller = createController(el, state, settings, surface, close)
  const pointer = attachPointer(controller)
  const viewport = window.visualViewport
  const detach = combine(pointer.detach, attachZoomInput(controller, pointer.busy), attachKeyboard(el.layer, close), listen(window, { resize }), viewport ? listen(viewport, { resize }) : () => {})

  open()

  return {
    close,
    destroy() {
      surface.dispose()
      controller.inertia.stop()
      detach()
      flight.destroy()
      el.layer.getAnimations().forEach((animation) => animation.cancel())
      Object.assign(el.layer.style, { pointerEvents: '', visibility: '' })
      source.style.visibility = ''
    },
  }
}

export type Viewer = ReturnType<typeof createViewer>
