import { useEffect } from 'react'
import Lenis from 'lenis'
import { readToken } from '../lib/tokens'

const LINE_HEIGHT = 40
const REST = 0.05

let instance: Lenis | null = null
export const getSmoothScroll = () => instance

export function useSmoothScroll() {
  useEffect(() => {
    const lenis = new Lenis({ smoothWheel: false })
    instance = lenis
    const smoothTime = readToken('--scroll-smooth') / 1000
    let target = window.scrollY
    let position = window.scrollY
    let velocity = 0
    let moving = false
    let last = 0

    const syncLimit = () => {
      const limit = Math.max(document.documentElement.scrollHeight - window.innerHeight, 0)
      if (Math.abs(limit - lenis.limit) > 1) lenis.resize()
      return limit
    }

    const onWheel = (event: WheelEvent) => {
      if (event.ctrlKey || event.defaultPrevented || lenis.isStopped) return
      if (Math.abs(event.deltaX) > Math.abs(event.deltaY)) return
      event.preventDefault()
      const unit = event.deltaMode === 1 ? LINE_HEIGHT : event.deltaMode === 2 ? window.innerHeight : 1
      if (!moving) {
        target = position = window.scrollY
        velocity = 0
      }
      target = Math.min(Math.max(target + event.deltaY * unit, 0), syncLimit())
      moving = true
    }
    window.addEventListener('wheel', onWheel, { passive: false })

    let frame = requestAnimationFrame(function tick(time) {
      const dt = Math.min((time - (last || time)) / 1000, 0.05)
      last = time
      lenis.raf(time)
      if (moving) {
        target = Math.min(target, syncLimit())
        const omega = 2 / smoothTime
        const x = omega * dt
        const decay = 1 / (1 + x + 0.48 * x * x + 0.235 * x * x * x)
        const change = position - target
        const temp = (velocity + omega * change) * dt
        velocity = (velocity - omega * temp) * decay
        position = target + (change + temp) * decay
        if (Math.abs(target - position) < REST && Math.abs(velocity) < REST) {
          position = target
          velocity = 0
          moving = false
        }
        lenis.scrollTo(position, { immediate: true, force: true })
      }
      frame = requestAnimationFrame(tick)
    })

    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('wheel', onWheel)
      lenis.destroy()
      instance = null
    }
  }, [])
}
