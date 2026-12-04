import Lenis, { type ScrollToOptions } from 'lenis'
import { createWheelSpring } from './wheelSpring'
import { createWheelTail } from './wheelTail'

let instance: Lenis | null = null
let interrupt: (() => void) | undefined
let tail: ReturnType<typeof createWheelTail> | undefined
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
  dropScrollMomentum()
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

export function dropScrollMomentum() {
  interrupt?.()
  tail?.mute()
}

export function stopSmoothScroll() {
  interrupt?.()
  const lenis = instance
  if (!lenis || !(lenis.isScrolling === 'smooth' || lenis.isLocked)) return
  heading = null
  jumpHere(lenis)
}

export function createSmoothScroll() {
  tail ??= createWheelTail()
  const lenis = new Lenis({ smoothWheel: false, respectReducedMotion: false })
  const spring = isMac() ? null : createWheelSpring(lenis)
  instance = lenis
  interrupt = spring?.stop

  return () => {
    interrupt = undefined
    cancelAnimationFrame(driver)
    spring?.destroy()
    lenis.destroy()
    instance = null
  }
}
