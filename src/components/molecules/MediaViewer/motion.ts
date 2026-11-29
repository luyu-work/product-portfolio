import { cssBezier, easeOf, type Bezier } from '../../../lib/bezier'
import type { Box, Zoom } from './geometry'

export type Pose = { x: number; y: number; k: number; ky?: number }
export type Rect = { left: number; top: number; right: number; bottom: number }
export type Shot = { pose: Pose; zoom: Zoom; corner: number; fade: number }
export type Segment = { from: Shot; to: Shot; duration: number; curve: Bezier; slot?: Rect }

const CLIP_STEP = 1000 / 120

const mix = (from: number, to: number, t: number) => from + (to - from) * t
const scaleY = (pose: Pose) => pose.ky ?? pose.k
export const poseTransform = (pose: Pose) => `translate(${pose.x}px, ${pose.y}px) scale(${pose.k}, ${scaleY(pose)})`
export const zoomTransform = (zoom: Zoom) => `translate(${zoom.x}px, ${zoom.y}px) scale(${zoom.s})`

function blend(from: Shot, to: Shot, t: number): Shot {
  return {
    pose: { x: mix(from.pose.x, to.pose.x, t), y: mix(from.pose.y, to.pose.y, t), k: mix(from.pose.k, to.pose.k, t), ky: mix(scaleY(from.pose), scaleY(to.pose), t) },
    zoom: { s: mix(from.zoom.s, to.zoom.s, t), x: mix(from.zoom.x, to.zoom.x, t), y: mix(from.zoom.y, to.zoom.y, t) },
    corner: mix(from.corner, to.corner, t),
    fade: mix(from.fade, to.fade, t),
  }
}

function clipPath(shot: Shot, box: Box, slot?: Rect) {
  const sx = shot.pose.k * shot.zoom.s
  const sy = scaleY(shot.pose) * shot.zoom.s
  const left = box.left + shot.pose.x + shot.zoom.x * shot.pose.k
  const top = box.top + shot.pose.y + shot.zoom.y * scaleY(shot.pose)
  const over = slot
    ? {
        top: Math.max(slot.top - top, 0),
        right: Math.max(left + box.width * sx - slot.right, 0),
        bottom: Math.max(top + box.height * sy - slot.bottom, 0),
        left: Math.max(slot.left - left, 0),
      }
    : { top: 0, right: 0, bottom: 0, left: 0 }
  const corner = (a: number, b: number) => Math.max(shot.corner - Math.max(a, b), 0)
  const corners = [corner(over.top, over.left), corner(over.top, over.right), corner(over.bottom, over.right), corner(over.bottom, over.left)]
  const px = (values: number[]) => values.map((value) => `${value}px`).join(' ')
  const edges = px([over.top / sy, over.right / sx, over.bottom / sy, over.left / sx])
  return `inset(${edges} round ${px(corners.map((value) => value / sx))} / ${px(corners.map((value) => value / sy))})`
}

export function buildMotion(segments: Segment[], box: Box) {
  const duration = segments.reduce((sum, segment) => sum + segment.duration, 0)
  const stage: Keyframe[] = []
  const image: Keyframe[] = []
  const clip: Keyframe[] = []
  const fade: Keyframe[] = []
  const last = segments[segments.length - 1]
  let elapsed = 0
  segments.forEach((segment, index) => {
    const offset = duration ? elapsed / duration : 0
    const easing = cssBezier(segment.curve)
    stage.push({ offset, transform: poseTransform(segment.from.pose), easing })
    image.push({ offset, transform: zoomTransform(segment.from.zoom), easing })
    fade.push({ offset, opacity: segment.from.fade, easing })
    const ease = easeOf(segment.curve)
    const steps = Math.max(Math.ceil(segment.duration / CLIP_STEP), 1)
    for (let step = index === 0 ? 0 : 1; step <= steps; step++) {
      const progress = step / steps
      const shot = blend(segment.from, segment.to, ease(progress))
      clip.push({ offset: duration ? (elapsed + progress * segment.duration) / duration : 1, clipPath: clipPath(shot, box, segment.slot) })
    }
    elapsed += segment.duration
  })
  stage.push({ offset: 1, transform: poseTransform(last.to.pose) })
  image.push({ offset: 1, transform: zoomTransform(last.to.zoom) })
  fade.push({ offset: 1, opacity: last.to.fade })
  return { duration, stage, image, clip, fade }
}
