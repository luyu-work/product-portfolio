import type { Point, Zoom } from './geometry'
import type { Settings } from './settings'
import type { ViewState } from './types'

const REST = 0.5
const MIN_SPAN = 16

type Sample = Point & { time: number }

export function createInertia(state: ViewState, settings: Settings, move: (zoom: Zoom) => void) {
  let samples: Sample[] = []
  let frame = 0

  function stop() {
    const moving = frame !== 0
    cancelAnimationFrame(frame)
    frame = 0
    return moving
  }

  function track(point: Point) {
    const time = performance.now()
    samples = samples.filter((sample) => time - sample.time < settings.velocityWindow)
    samples.push({ ...point, time })
  }

  function release() {
    const start = performance.now()
    const recent = samples.filter((sample) => start - sample.time < settings.velocityWindow)
    if (recent.length < 2) return
    const [first, last] = [recent[0], recent[recent.length - 1]]
    const span = Math.max(start - first.time, MIN_SPAN)
    const velocity = { x: (last.x - first.x) / span, y: (last.y - first.y) / span }
    const speed = Math.hypot(velocity.x, velocity.y)
    if (speed < settings.inertiaVelocity) return
    const from = state.zoom
    const glide = () => {
      if (state.closing) return void stop()
      const decay = Math.exp((start - performance.now()) / settings.inertia)
      const travel = settings.inertia * (1 - decay)
      const before = state.zoom
      move({ s: from.s, x: from.x + velocity.x * travel, y: from.y + velocity.y * travel })
      const stuck = state.zoom.x === before.x && state.zoom.y === before.y
      frame = stuck || speed * settings.inertia * decay < REST ? 0 : requestAnimationFrame(glide)
    }
    frame = requestAnimationFrame(glide)
  }

  return {
    stop,
    track,
    release,
    begin(point: Point) {
      samples = []
      track(point)
    },
  }
}
