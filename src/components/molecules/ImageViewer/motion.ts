import type { Box, Zoom } from './geometry'

export type Pose = { x: number; y: number; k: number }
export type Rect = { left: number; top: number; right: number; bottom: number }
export type Shot = { pose: Pose; zoom: Zoom; corner: number; fade: number }
export type Segment = { from: Shot; to: Shot; duration: number; ease: (t: number) => number; slot?: Rect }

const FRAME = 1000 / 60

const mix = (from: number, to: number, t: number) => from + (to - from) * t
export const poseTransform = (pose: Pose) => `translate(${pose.x}px, ${pose.y}px) scale(${pose.k})`
export const zoomTransform = (zoom: Zoom) => `translate(${zoom.x}px, ${zoom.y}px) scale(${zoom.s})`

function blend(from: Shot, to: Shot, t: number): Shot {
  return {
    pose: { x: mix(from.pose.x, to.pose.x, t), y: mix(from.pose.y, to.pose.y, t), k: mix(from.pose.k, to.pose.k, t) },
    zoom: { s: mix(from.zoom.s, to.zoom.s, t), x: mix(from.zoom.x, to.zoom.x, t), y: mix(from.zoom.y, to.zoom.y, t) },
    corner: mix(from.corner, to.corner, t),
    fade: mix(from.fade, to.fade, t),
  }
}

function clipPath(shot: Shot, box: Box, slot?: Rect) {
  const scale = shot.pose.k * shot.zoom.s
  const left = box.left + shot.pose.x + shot.zoom.x * shot.pose.k
  const top = box.top + shot.pose.y + shot.zoom.y * shot.pose.k
  const over = slot
    ? {
        top: Math.max(slot.top - top, 0),
        right: Math.max(left + box.width * scale - slot.right, 0),
        bottom: Math.max(top + box.height * scale - slot.bottom, 0),
        left: Math.max(slot.left - left, 0),
      }
    : { top: 0, right: 0, bottom: 0, left: 0 }
  const round = (a: number, b: number) => Math.max(shot.corner - Math.max(a, b), 0) / scale
  const edges = [over.top, over.right, over.bottom, over.left].map((value) => `${value / scale}px`).join(' ')
  const corners = [round(over.top, over.left), round(over.top, over.right), round(over.bottom, over.right), round(over.bottom, over.left)]
  return `inset(${edges} round ${corners.map((value) => `${value}px`).join(' ')})`
}

export function buildMotion(segments: Segment[], box: Box) {
  const duration = segments.reduce((sum, segment) => sum + segment.duration, 0)
  const stage: Keyframe[] = []
  const image: Keyframe[] = []
  const fade: Keyframe[] = []
  let elapsed = 0
  segments.forEach((segment, index) => {
    const steps = Math.max(Math.ceil(segment.duration / FRAME), 1)
    for (let step = index === 0 ? 0 : 1; step <= steps; step++) {
      const progress = step / steps
      const offset = duration ? (elapsed + progress * segment.duration) / duration : 1
      const shot = blend(segment.from, segment.to, segment.ease(progress))
      stage.push({ offset, transform: poseTransform(shot.pose) })
      image.push({
        offset,
        transform: zoomTransform(shot.zoom),
        borderRadius: '0px',
        clipPath: clipPath(shot, box, segment.slot),
      })
      fade.push({ offset, opacity: shot.fade })
    }
    elapsed += segment.duration
  })
  return { duration, stage, image, fade }
}
