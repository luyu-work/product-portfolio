export type Frame = { x: number; y: number; scale: number; width: number; height: number }
export type Box = { left: number; top: number; width: number; height: number }
export type Point = { x: number; y: number }
export type Zoom = { s: number; x: number; y: number }

export function readFrame(): Frame {
  const view = window.visualViewport
  if (!view) return { x: 0, y: 0, scale: 1, width: window.innerWidth, height: window.innerHeight }
  return { x: view.offsetLeft, y: view.offsetTop, scale: view.scale, width: view.width * view.scale, height: view.height * view.scale }
}

export const toLayer = (frame: Frame, x: number, y: number): Point => ({ x: (x - frame.x) * frame.scale, y: (y - frame.y) * frame.scale })

export function fit(natural: { width: number; height: number }, frame: Frame, inset: number): Box {
  const room = { width: Math.max(frame.width - inset * 2, 0), height: Math.max(frame.height - inset * 2, 0) }
  const scale = Math.min(room.width / natural.width, room.height / natural.height)
  const width = Math.floor(natural.width * scale)
  const height = Math.floor(natural.height * scale)
  return { width, height, left: Math.floor((frame.width - width) / 2), top: Math.floor((frame.height - height) / 2) }
}

function clampAxis(offset: number, size: number, view: number, scale: number, value: number) {
  const scaled = size * scale
  if (scaled <= view) return (size - scaled) / 2
  return Math.min(Math.max(value, view - offset - scaled), -offset)
}

export function clampZoom(zoom: Zoom, box: Box, frame: Frame, max: number): Zoom {
  const s = Math.min(Math.max(zoom.s, 1), max)
  return {
    s,
    x: clampAxis(box.left, box.width, frame.width, s, zoom.x),
    y: clampAxis(box.top, box.height, frame.height, s, zoom.y),
  }
}

export function zoomAt(zoom: Zoom, point: Point, s: number): Zoom {
  return { s, x: point.x - ((point.x - zoom.x) * s) / zoom.s, y: point.y - ((point.y - zoom.y) * s) / zoom.s }
}
