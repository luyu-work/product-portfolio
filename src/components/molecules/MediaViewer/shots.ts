import { readBezier, trimBezier } from '../../../lib/bezier'
import { IDENTITY, toLayer } from './geometry'
import type { Pose, Rect, Segment, Shot } from './motion'
import type { Settings } from './settings'
import type { Surface } from './surface'
import type { ViewState } from './types'

type PathOptions = { source: HTMLElement; state: ViewState; settings: Settings; surface: Surface; radius: number; sourceRadius: number }

const snapToDevice = (value: number) => Math.round(value * devicePixelRatio) / devicePixelRatio

function clipBounds(source: HTMLElement) {
  let bounds: Rect | undefined
  for (let node = source.parentElement; node && node !== document.body; node = node.parentElement) {
    const style = getComputedStyle(node)
    if (style.overflowX === 'visible' && style.overflowY === 'visible') continue
    const next = node.getBoundingClientRect()
    bounds = bounds
      ? { left: Math.max(bounds.left, next.left), top: Math.max(bounds.top, next.top), right: Math.min(bounds.right, next.right), bottom: Math.min(bounds.bottom, next.bottom) }
      : { left: next.left, top: next.top, right: next.right, bottom: next.bottom }
  }
  return bounds
}

export function createPath({ source, state, settings, surface, radius, sourceRadius }: PathOptions) {
  const curve = trimBezier(readBezier(settings.easing), settings.trim)
  const popCurve = readBezier(settings.popEasing)

  function sourcePose(): Pose {
    const rect = source.getBoundingClientRect()
    const left = snapToDevice(rect.left)
    const top = snapToDevice(rect.top)
    const width = snapToDevice(rect.right) - left
    const height = snapToDevice(rect.bottom) - top
    const { frame, box } = state
    const point = toLayer(frame, left, top)
    return { x: point.x - box.left, y: point.y - box.top, k: (width * frame.scale) / box.width, ky: (height * frame.scale) / box.height }
  }

  function sourceSlot(): Rect | undefined {
    const rect = source.getBoundingClientRect()
    const bounds = clipBounds(source)
    if (!bounds || !(bounds.left > rect.left || bounds.top > rect.top || bounds.right < rect.right || bounds.bottom < rect.bottom)) return undefined
    const start = toLayer(state.frame, bounds.left, bounds.top)
    const end = toLayer(state.frame, bounds.right, bounds.bottom)
    return { left: start.x, top: start.y, right: end.x, bottom: end.y }
  }

  const sourceShot = (): Shot => ({ pose: sourcePose(), zoom: IDENTITY, corner: sourceRadius * state.frame.scale, fade: 0 })
  const viewShot = (): Shot => ({ pose: { x: 0, y: state.drag, k: 1 }, zoom: state.zoom, corner: radius, fade: surface.fade() })

  function centerShot(slot: Rect): Shot {
    const { box, frame } = state
    const width = slot.right - slot.left
    const height = slot.bottom - slot.top
    const k = Math.min(width / box.width, height / box.height) * settings.slotScale
    const pose = { x: slot.left + (width - box.width * k) / 2 - box.left, y: slot.top + (height - box.height * k) / 2 - box.top, k }
    return { pose, zoom: IDENTITY, corner: radius * frame.scale, fade: 0 }
  }

  return (opening: boolean): Segment[] => {
    const slot = sourceSlot()
    const page = sourceShot()
    const view = viewShot()
    const main = { duration: settings.duration, curve }
    if (!slot) return [opening ? { ...main, from: page, to: view } : { ...main, from: view, to: page }]
    const center = centerShot(slot)
    const dropped = { ...page, pose: { ...page.pose, y: page.pose.y + settings.slotDrop * state.frame.scale } }
    const drop = { duration: settings.dropDuration, curve, slot }
    const pop = { duration: settings.popDuration, curve: popCurve, slot }
    if (opening) return [{ ...drop, from: page, to: center }, { ...main, from: center, to: view }]
    return [{ ...main, from: view, to: center }, { ...drop, from: center, to: dropped }, { ...pop, from: dropped, to: page }]
  }
}
