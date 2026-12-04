import { fit, readFrame, shownBox } from './geometry'
import { poseTransform, zoomTransform } from './motion'
import type { Settings } from './settings'
import type { ViewerElements, ViewerOptions, ViewState } from './types'

const snap = (value: number) => Math.round(value * window.devicePixelRatio) / window.devicePixelRatio

export function createSurface(el: ViewerElements, state: ViewState, settings: Settings, { natural, crop, dim, settling }: ViewerOptions, radius: number) {
  const chrome = [el.close, ...(el.controls ? [el.controls] : [])]
  const media = [el.image, ...(el.proxy ? [el.proxy] : [])]
  const brightness = dim ? settings.dim : 1
  let timer = 0

  const fade = () => 1 - Math.min(Math.abs(state.drag) / settings.fade, 1)

  function placeControls() {
    if (!el.controls) return
    const { controlsGap: gap, controlsSide: side, controlsMax: max, controlsPinned: pinned, controlsBottom: offset } = settings
    const height = snap(settings.controlsHeight)
    const inset = snap((settings.controlsHeight - settings.controlsToggle) / 2)
    const shown = shownBox(state.box, crop)
    const bottom = shown.top + shown.height
    const space = state.frame.height - bottom
    const width = Math.min(max, state.frame.width - side * 2)
    const floating = space > height ? bottom + (space - height) / 2 : bottom - height - gap
    el.controls.style.setProperty('--size-viewer-controls', `${height}px`)
    el.controls.style.setProperty('--size-viewer-toggle', `${height - inset * 2}px`)
    Object.assign(el.controls.style, {
      left: `${snap(pinned ? (state.frame.width - width) / 2 : shown.left + (shown.width - width) / 2)}px`,
      top: `${snap(pinned ? state.frame.height - height - offset : floating)}px`,
      width: `${snap(width)}px`,
    })
  }

  function layout() {
    const frame = readFrame()
    const box = fit(natural, frame, settings.inset, crop)
    Object.assign(state, { frame, box })
    Object.assign(el.layer.style, { width: `${frame.width}px`, height: `${frame.height}px`, transform: `translate(${frame.x}px, ${frame.y}px) scale(${1 / frame.scale})` })
    media.forEach((element) => (element.style.filter = `brightness(${brightness})`))
    Object.assign(el.stage.style, { left: `${box.left}px`, top: `${box.top}px`, width: `${box.width}px`, height: `${box.height}px` })
    placeControls()
  }

  function paint() {
    media.forEach((element) => Object.assign(element.style, { transform: zoomTransform(state.zoom), borderRadius: `${radius / state.zoom.s}px` }))
    el.stage.style.transform = poseTransform({ x: 0, y: state.drag, k: 1 })
    const opacity = String(fade())
    ;[el.overlay, ...chrome].forEach((element) => (element.style.opacity = opacity))
  }

  function settle(change: () => void) {
    el.layer.classList.add(settling)
    change()
    paint()
    clearTimeout(timer)
    timer = window.setTimeout(() => el.layer.classList.remove(settling), settings.duration)
  }

  return { chrome, media, fade, layout, paint, settle, dispose: () => clearTimeout(timer) }
}

export type Surface = ReturnType<typeof createSurface>
