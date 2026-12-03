import { clamp } from '../../../lib/math'

export type Size = { width: number; height: number }
export type Frame = { x: number; y: number; scale: number; width: number; height: number }
export type Box = { left: number; top: number; width: number; height: number }
export type Point = { x: number; y: number }
export type Zoom = { s: number; x: number; y: number }
export type Crop = { left: number; top: number; right: number; bottom: number }

export const IDENTITY: Zoom = { s: 1, x: 0, y: 0 }

const NO_CROP: Crop = { left: 0, top: 0, right: 0, bottom: 0 }

export function readFrame(): Frame {
  const view = window.visualViewport
  if (!view) return { x: 0, y: 0, scale: 1, width: window.innerWidth, height: window.innerHeight }
  return { x: view.offsetLeft, y: view.offsetTop, scale: view.scale, width: view.width * view.scale, height: view.height * view.scale }
}

export const toLayer = (frame: Frame, x: number, y: number): Point => ({ x: (x - frame.x) * frame.scale, y: (y - frame.y) * frame.scale })

export function fit(natural: Size, frame: Frame, inset: number, crop: Crop = NO_CROP): Box {
  const room = { width: Math.max(frame.width - inset * 2, 0), height: Math.max(frame.height - inset * 2, 0) }
  const shownX = 1 - crop.left - crop.right
  const shownY = 1 - crop.top - crop.bottom
  const scale = Math.min(room.width / (natural.width * shownX), room.height / (natural.height * shownY))
  const width = Math.floor(natural.width * scale)
  const height = Math.floor(natural.height * scale)
  return {
    width,
    height,
    left: Math.floor((frame.width - width * shownX) / 2 - width * crop.left),
    top: Math.floor((frame.height - height * shownY) / 2 - height * crop.top),
  }
}

export function shownBox(box: Box, crop: Crop = NO_CROP): Box {
  return {
    left: box.left + box.width * crop.left,
    top: box.top + box.height * crop.top,
    width: box.width * (1 - crop.left - crop.right),
    height: box.height * (1 - crop.top - crop.bottom),
  }
}

function clampAxis(offset: number, size: number, view: number, scale: number, value: number) {
  const scaled = size * scale
  if (scaled <= view) return (size - scaled) / 2
  return clamp(value, view - offset - scaled, -offset)
}

export function clampZoom(zoom: Zoom, box: Box, frame: Frame, max: number): Zoom {
  const s = clamp(zoom.s, 1, max)
  return {
    s,
    x: clampAxis(box.left, box.width, frame.width, s, zoom.x),
    y: clampAxis(box.top, box.height, frame.height, s, zoom.y),
  }
}

export function zoomAt(zoom: Zoom, point: Point, s: number): Zoom {
  return { s, x: point.x - ((point.x - zoom.x) * s) / zoom.s, y: point.y - ((point.y - zoom.y) * s) / zoom.s }
}

export function cropOf(media: HTMLElement, frame: HTMLElement): Crop {
  const outer = media.getBoundingClientRect()
  const inner = frame.getBoundingClientRect()
  const side = (value: number, size: number) => Math.max(value, 0) / size
  return {
    left: side(inner.left - outer.left, outer.width),
    top: side(inner.top - outer.top, outer.height),
    right: side(outer.right - inner.right, outer.width),
    bottom: side(outer.bottom - inner.bottom, outer.height),
  }
}
