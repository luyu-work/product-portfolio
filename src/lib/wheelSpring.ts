import type Lenis from 'lenis'
import { listen } from './dom'
import { clamp } from './math'
import { readSeconds, readToken, toSeconds } from './tokens'
import { isWheelNotch, wheelUnit } from './wheel'

const REST = 0.05
const MAX_STEP = 0.05
const DRIFT = 2

export function createWheelSpring(lenis: Lenis) {
  const notchTime = readSeconds('--scroll-smooth')
  const padTime = readSeconds('--scroll-smooth-pad')
  const gestureGap = readToken('--scroll-tail-gap')
  let seen = -Infinity
  let pad = false
  let limit = 0
  let target = 0
  let position = 0
  let velocity = 0
  let frame = 0
  let last = 0
  let applied = 0

  const measure = () => {
    limit = Math.max(document.documentElement.scrollHeight - window.innerHeight, 0)
  }
  const observer = new ResizeObserver(measure)
  observer.observe(document.body)
  measure()

  const stop = () => {
    cancelAnimationFrame(frame)
    frame = 0
  }

  const advance = (dt: number) => {
    const omega = 2 / (pad ? padTime : notchTime)
    const x = omega * dt
    const decay = 1 / (1 + x + 0.48 * x * x + 0.235 * x * x * x)
    const change = position - target
    const temp = (velocity + omega * change) * dt
    velocity = (velocity - omega * temp) * decay
    position = target + (change + temp) * decay
  }

  const tick = (time: number) => {
    if (lenis.isScrolling === 'smooth' || Math.abs(window.scrollY - applied) > DRIFT) {
      frame = 0
      return
    }
    advance(Math.min(toSeconds(time - (last || time)), MAX_STEP))
    last = time
    const done = Math.abs(target - position) < REST && Math.abs(velocity) < REST
    if (done) position = target
    window.scrollTo({ top: position, behavior: 'instant' })
    applied = window.scrollY
    frame = done ? 0 : requestAnimationFrame(tick)
  }

  const onWheel = (event: WheelEvent) => {
    if (event.ctrlKey || event.defaultPrevented || lenis.isStopped || lenis.isLocked) return
    if (Math.abs(event.deltaX) > Math.abs(event.deltaY)) return
    event.preventDefault()
    if (event.timeStamp - seen > gestureGap) pad = false
    pad ||= !isWheelNotch(event)
    seen = event.timeStamp
    const unit = wheelUnit(event)
    if (!frame) {
      target = position = applied = window.scrollY
      velocity = 0
      last = 0
      frame = requestAnimationFrame(tick)
    }
    target = clamp(target + event.deltaY * unit, 0, limit)
  }

  const unlisten = listen(window, { wheel: onWheel }, { passive: false })

  return {
    stop,
    destroy() {
      stop()
      unlisten()
      observer.disconnect()
    },
  }
}
