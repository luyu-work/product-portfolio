import Lenis, { type ScrollToOptions } from 'lenis'
import { createWheelSpring } from './wheelSpring'
import { createWheelTail } from './wheelTail'

let instance: Lenis | null = null
let interrupt: (() => void) | undefined
let muteTail: (() => void) | undefined
let heading: number | null = null
let driver = 0

export const getSmoothScroll = () => instance

const isMac = () => /mac/i.test((navigator as Navigator & { userAgentData?: { platform: string } }).userAgentData?.platform ?? navigator.platform)

const jumpHere = (lenis: Lenis) => lenis.scrollTo(window.scrollY, { immediate: true, force: true })

function drive(lenis: Lenis) {
  cancelAnimationFrame(driver)
  lenis.time = 0
  const step = (time: number) => {
    lenis.raf(time)
    if (lenis.isScrolling === 'smooth') driver = requestAnimationFrame(step)
  }
  driver = requestAnimationFrame(step)
}

export function smoothScrollTo(top: number, options: ScrollToOptions) {
  const lenis = instance
  if (!lenis) return
  if (heading === top && (lenis.isLocked || lenis.isScrolling === 'smooth')) return
  interrupt?.()
  muteTail?.()
  jumpHere(lenis)
  heading = top
  lenis.scrollTo(top, {
    ...options,
    lock: true,
    onComplete: (scroll) => {
      heading = null
      options.onComplete?.(scroll)
    },
  })
  drive(lenis)
}

export function stopSmoothScroll() {
  interrupt?.()
  const lenis = instance
  if (!lenis || !(lenis.isScrolling === 'smooth' || lenis.isLocked)) return
  heading = null
  jumpHere(lenis)
}

export function createSmoothScroll() {
  const tail = createWheelTail()
  const lenis = new Lenis({ smoothWheel: false, respectReducedMotion: false })
  const spring = isMac() ? null : createWheelSpring(lenis)
  instance = lenis
  interrupt = spring?.stop
  muteTail = tail.mute

  return () => {
    interrupt = undefined
    muteTail = undefined
    tail.destroy()
    cancelAnimationFrame(driver)
    spring?.destroy()
    lenis.destroy()
    instance = null
  }
}
