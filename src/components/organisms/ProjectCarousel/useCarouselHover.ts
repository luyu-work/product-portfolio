import { useRef, type RefObject } from 'react'
import gsap from 'gsap'
import { toSeconds } from '../../../lib/tokens'
import { HOVER } from './config'
import styles from './ProjectCarousel.module.css'
import type { DragState, Runtime } from './types'

export function useCarouselHover(
  { sceneRef, stateRef, glRef, geometryRef, interactiveRef, hoversRef, revealsRef, hoverIndexRef, movingRef }: Runtime,
  render: () => void,
  pointerRef: RefObject<{ x: number; y: number } | null>,
  dragRef: RefObject<DragState | null>,
) {
  const cardAt = (clientX: number, clientY: number) => {
    const sceneEl = sceneRef.current
    if (!sceneEl || !interactiveRef.current) return -1
    const { starts, widths, page, height } = geometryRef.current
    const rect = sceneEl.getBoundingClientRect()
    const x = clientX - rect.left - (rect.width / 2 - page / 2)
    const y = clientY - rect.top
    if (y < 0 || y > height) return -1
    const along = x + stateRef.current.offset
    return starts.findIndex((start, card) => along >= start && along <= start + widths[card])
  }

  const timelines = useRef<(gsap.core.Timeline | undefined)[]>([])
  const start = (card: number) => {
    timelines.current[card]?.kill()
    const timeline = gsap.timeline({ onUpdate: render })
    timelines.current[card] = timeline
    return timeline
  }

  const show = (card: number) => {
    const total = glRef.current?.pieces[card]?.painter.revealDuration ?? 0
    start(card)
      .to(hoversRef.current, { [card]: 1, duration: HOVER.shrink, ease: HOVER.ease }, 0)
      .to(revealsRef.current, { [card]: total, duration: toSeconds(total), ease: 'none' }, HOVER.textDelay)
  }

  const hide = (card: number) => {
    const left = toSeconds(revealsRef.current[card] ?? 0) / HOVER.hideSpeed
    start(card)
      .to(revealsRef.current, { [card]: 0, duration: left, ease: 'none' }, 0)
      .to(hoversRef.current, { [card]: 0, duration: HOVER.back / HOVER.hideSpeed, ease: HOVER.hideEase }, left * HOVER.backAfter)
  }

  const setHover = (next: number) => {
    if (next === hoverIndexRef.current) return
    const previous = hoverIndexRef.current
    hoverIndexRef.current = next
    sceneRef.current?.classList.toggle(styles.overCard, next >= 0)
    if (previous >= 0) hide(previous)
    if (next >= 0) show(next)
  }

  const syncHover = () => {
    const point = pointerRef.current
    setHover(point && !dragRef.current?.moved && !movingRef.current ? cardAt(point.x, point.y) : -1)
  }

  return { cardAt, setHover, syncHover }
}
