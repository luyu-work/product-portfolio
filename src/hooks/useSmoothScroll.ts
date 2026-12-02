import { useEffect } from 'react'
import Lenis, { type ScrollToOptions } from 'lenis'
import { readSeconds, toSeconds } from '../lib/tokens'
import { wheelUnit } from '../lib/wheel'

const REST = 0.05

let instance: Lenis | null = null
let interrupt: (() => void) | null = null
let heading: number | null = null
export const getSmoothScroll = () => instance

export function smoothScrollTo(top: number, options: ScrollToOptions) {
  const lenis = instance
  if (!lenis) return
  if (heading === top && (lenis.isLocked || lenis.isScrolling === 'smooth')) return
  interrupt?.()
  lenis.scrollTo(window.scrollY, { immediate: true, force: true })
  heading = top
  lenis.scrollTo(top, {
    ...options,
    lock: true,
    onComplete: (scroll) => {
      heading = null
      options.onComplete?.(scroll)
    },
  })
}

export function stopSmoothScroll() {
  interrupt?.()
  const lenis = instance
  if (!lenis || !(lenis.isScrolling === 'smooth' || lenis.isLocked)) return
  heading = null
  lenis.scrollTo(window.scrollY, { immediate: true, force: true })
}

const isMac =() => /mac/i.test((navigator as Navigator & { userAgentData?: { platform: string } }).userAgentData?.platform ?? navigator.platform)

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

    const smoothTime = readSeconds('--scroll-smooth')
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

    const tick = (time: number) => {
      if (lenis.isScrolling === 'smooth') {
        frame = 0
        return
      }
      if (Math.abs(window.scrollY - applied) > 2) {
        frame = 0
        return
      }
      const dt = Math.min(toSeconds(time - (last || time)), 0.05)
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
      applied = window.scrollY
      frame = done ? 0 : requestAnimationFrame(tick)
    }

    const onWheel = (event: WheelEvent) => {
      if (event.ctrlKey || event.defaultPrevented || lenis.isStopped || lenis.isLocked) return
      if (Math.abs(event.deltaX) > Math.abs(event.deltaY)) return
      event.preventDefault()
      const unit = wheelUnit(event)
      if (!frame) {
        target = position = applied = window.scrollY
        velocity = 0
        last = 0
        frame = requestAnimationFrame(tick)
      }
      target = Math.min(Math.max(target + event.deltaY * unit, 0), limit)
    }
    window.addEventListener('wheel', onWheel, { passive: false })
    interrupt = () => {
      cancelAnimationFrame(frame)
      frame = 0
    }

    return () => {
      interrupt = null
      cancelAnimationFrame(frame)
      window.removeEventListener('wheel', onWheel)
      observer.disconnect()
      lenis.destroy()
      instance = null
    }
  }, [])
}
