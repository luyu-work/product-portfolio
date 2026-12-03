import { useLayoutEffect, useRef, useState, type RefObject } from 'react'
import gsap from 'gsap'
import { HEIGHT_EASE } from '../../../config/timing'
import { getSmoothScroll } from '../../../lib/scroll'
import { readSeconds } from '../../../lib/tokens'

export type TabId = 'cases' | 'experience' | 'contacts'

export function useTabGlide(section: RefObject<HTMLElement | null>) {
  const [active, setActive] = useState<TabId>('cases')
  const scrollBefore = useRef(0)
  const previous = useRef<TabId>('cases')

  const change = (next: TabId) => {
    scrollBefore.current = window.scrollY
    setActive(next)
  }

  useLayoutEffect(() => {
    const jump = scrollBefore.current - window.scrollY
    scrollBefore.current = window.scrollY
    const scroll = getSmoothScroll()
    scroll?.start()
    const from = previous.current
    previous.current = active
    const page = section.current?.closest('main')
    const smooth = active === 'contacts' || (from === 'experience' && active === 'cases')
    if (!smooth || jump <= 1 || !page) return
    scroll?.scrollTo(window.scrollY, { immediate: true, force: true })
    scroll?.stop()
    gsap.fromTo(page, { y: -jump }, { y: 0, duration: readSeconds('--duration-height'), ease: HEIGHT_EASE, clearProps: 'transform', onComplete: () => scroll?.start() })
  }, [active, section])

  return [active, change] as const
}
