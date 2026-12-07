import { afterFrames, whenIdle } from '../../../lib/async'
import { FRAME_MS, IDLE_TIMEOUT_MS, VISIBLE } from './config'

export function watchArrival(element: Element, urgent: boolean) {
  let observer: IntersectionObserver | undefined
  const arrived = new Promise<void>((resolve) => {
    observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        urgent = true
        resolve()
      },
      { threshold: Math.min(VISIBLE, (window.innerHeight / element.clientHeight) * VISIBLE) },
    )
    observer.observe(element)
  })
  const pause = () =>
    new Promise<void>((resolve) => {
      if (urgent) afterFrames(1, () => window.setTimeout(resolve))
      else whenIdle(resolve, { timeout: IDLE_TIMEOUT_MS, fallback: FRAME_MS })
    })

  return { arrived, pause, disconnect: () => observer?.disconnect() }
}
