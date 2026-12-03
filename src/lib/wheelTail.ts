import { listen } from './dom'
import { readToken } from './tokens'

export function createWheelTail() {
  const quiet = readToken('--scroll-tail-gap')
  let last = -Infinity
  let direction = 0
  let muted = false

  const onWheel = (event: WheelEvent) => {
    if (event.ctrlKey) return
    const sign = Math.sign(event.deltaY)
    if (muted && (event.timeStamp - last > quiet || (sign !== 0 && sign !== direction))) muted = false
    last = event.timeStamp
    if (sign !== 0) direction = sign
    if (!muted) return
    event.preventDefault()
    event.stopPropagation()
  }

  const unlisten = listen(window, { wheel: onWheel }, { passive: false, capture: true })

  return {
    mute() {
      muted = performance.now() - last < quiet
    },
    destroy: unlisten,
  }
}
