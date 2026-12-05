import { listen } from './dom'
import { readToken } from './tokens'
import { wheelUnit } from './wheel'

const NOISE = 2
const AXIS_LEAD = 2
const STEADY = 0.9
const STALL = 50

type Sample = { time: number; size: number }

const median = (values: number[]) => values.toSorted((a, b) => a - b)[Math.floor(values.length / 2)]

export function createWheelTail() {
  const quiet = readToken('--scroll-tail-gap')
  const hold = readToken('--scroll-tail-hold')
  const climb = readToken('--scroll-tail-rises')
  let last = -Infinity
  let course = ''
  let size = 0
  let rises = 0
  let trail: Sample[] = []
  let since = 0
  let muted = false
  let beat = 0
  let frame = 0

  const pulse = () => {
    beat = performance.now()
    frame = muted ? requestAnimationFrame(pulse) : 0
  }

  const held = (time: number) => {
    trail = trail.filter((sample) => sample.time >= since && time - sample.time < hold)
    if (time - since < hold) return false
    const pace = (recent: boolean) => {
      return median(trail.filter((sample) => time - sample.time < hold / 2 === recent).map((sample) => sample.size))
    }
    return pace(true) >= pace(false) * STEADY
  }

  const resumes = (time: number, next: number, heading: string) => {
    const now = performance.now()
    const stall = now - beat
    if (stall > STALL) since = now
    trail.push({ time, size: next })
    return time - last - stall > quiet || heading !== course || rises >= climb || (next > NOISE && held(time))
  }

  const onWheel = (event: WheelEvent) => {
    if (event.ctrlKey) return
    const vertical = Math.abs(event.deltaY) >= Math.abs(event.deltaX)
    const [main, side] = vertical ? [event.deltaY, event.deltaX] : [event.deltaX, event.deltaY]
    const next = Math.abs(main) * wheelUnit(event)
    const clear = next > NOISE && Math.abs(main) >= Math.abs(side) * AXIS_LEAD
    const heading = clear ? `${vertical ? 'y' : 'x'}${Math.sign(main)}` : course
    rises = next < size ? 0 : rises + Number(next > size + NOISE)
    if (muted) muted = !resumes(event.timeStamp, next, heading)
    last = event.timeStamp
    course = heading
    size = next
    if (!muted) return
    event.preventDefault()
    event.stopPropagation()
  }

  listen(window, { wheel: onWheel }, { passive: false, capture: true })

  return {
    mute() {
      muted = performance.now() - last < quiet
      rises = 0
      trail = []
      since = performance.now()
      cancelAnimationFrame(frame)
      pulse()
    },
  }
}
