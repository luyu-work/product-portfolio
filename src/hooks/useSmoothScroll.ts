import { useEffect } from 'react'
import Lenis from 'lenis'
import { readToken } from '../lib/tokens'

const LINE_HEIGHT = 40
const REST = 0.05

let instance: Lenis | null = null
export const getSmoothScroll = () => instance

const isMac = () => /mac/i.test((navigator as Navigator & { userAgentData?: { platform: string } }).userAgentData?.platform ?? navigator.platform)

export function useSmoothScroll() {
  useEffect(() => {
    const lenis = new Lenis({ smoothWheel: false, autoRaf: true, respectReducedMotion: false })
    instance = lenis
    if (isMac()) {
      return () => {
        lenis.destroy()
        instance = null
      }
    }

    const smoothTime = readToken('--scroll-smooth') / 1000
    let limit = 0
    let target = 0
    let position = 0
    let velocity = 0
    let frame = 0
    let last = 0

    const measure = () => {
      limit = Math.max(document.documentElement.scrollHeight - window.innerHeight, 0)
    }
    const observer = new ResizeObserver(measure)
    observer.observe(document.body)
    measure()

    const tick = (time: number) => {
      const dt = Math.min((time - (last || time)) / 1000, 0.05)
      last = time
      const omega = 2 / smoothTime
      const x = omega * dt
      const decay = 1 / (1 + x + 0.48 * x * x + 0.235 * x * x * x)
      const change = position - target
      const temp = (velocity + omega * change) * dt
      velocity = (velocity - omega * temp) * decay
      position = target + (change + temp) * decay
      const done = Math.abs(target - position) < REST && Math.abs(velocity) < REST
      if (done) position = target
      window.scrollTo({ top: position, behavior: 'instant' })
      frame = done ? 0 : requestAnimationFrame(tick)
    }

    const onWheel = (event: WheelEvent) => {
      if (event.ctrlKey || event.defaultPrevented || lenis.isStopped) return
      if (Math.abs(event.deltaX) > Math.abs(event.deltaY)) return
      event.preventDefault()
      const unit = event.deltaMode === 1 ? LINE_HEIGHT : event.deltaMode === 2 ? window.innerHeight : 1
      if (!frame) {
        target = position = window.scrollY
        velocity = 0
        last = 0
        frame = requestAnimationFrame(tick)
      }
      target = Math.min(Math.max(target + event.deltaY * unit, 0), limit)
    }
    window.addEventListener('wheel', onWheel, { passive: false })

    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('wheel', onWheel)
      observer.disconnect()
      lenis.destroy()
      instance = null
    }
  }, [])
}
