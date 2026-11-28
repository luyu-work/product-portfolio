import { useRef, type MutableRefObject } from 'react'
import gsap from 'gsap'
import { toSeconds } from '../../../lib/tokens'
import { HOVER } from './config'
import styles from './ProjectCarousel.module.css'
import type { DragState, Geometry, Runtime } from './types'

export function useCarouselHover(
  { sceneRef, state, gl, interactive, hovers, reveals, hoverIndex }: Runtime,
  { starts, widths, page, height }: Geometry,
  render: () => void,
  pointer: MutableRefObject<{ x: number; y: number } | null>,
  drag: MutableRefObject<DragState | null>,
) {

  const cardAt = (clientX: number, clientY: number) => {
    const sceneEl = sceneRef.current
    if (!sceneEl || !interactive.current) return -1
    const rect = sceneEl.getBoundingClientRect()
    const x = clientX - rect.left - (rect.width / 2 - page / 2)
    const y = clientY - rect.top
    if (y < 0 || y > height) return -1
    const along = x + state.current.offset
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
    const total = gl.current?.pieces[card]?.painter.revealDuration ?? 0
    start(card)
      .to(hovers.current, { [card]: 1, duration: HOVER.shrink, ease: HOVER.ease }, 0)
      .to(reveals.current, { [card]: total, duration: toSeconds(total), ease: 'none' }, HOVER.textDelay)
  }

  const hide = (card: number) => {
    const left = toSeconds(reveals.current[card] ?? 0) / HOVER.hideSpeed
    start(card)
      .to(reveals.current, { [card]: 0, duration: left, ease: 'none' }, 0)
      .to(hovers.current, { [card]: 0, duration: HOVER.back / HOVER.hideSpeed, ease: HOVER.hideEase }, left * HOVER.backAfter)
  }

  const setHover = (next: number) => {
    if (next === hoverIndex.current) return
    const previous = hoverIndex.current
    hoverIndex.current = next
    sceneRef.current?.classList.toggle(styles.overCard, next >= 0)
    if (previous >= 0) hide(previous)
    if (next >= 0) show(next)
  }

  const syncHover = () => {
    const point = pointer.current
    setHover(point && !drag.current?.moved ? cardAt(point.x, point.y) : -1)
  }

  return { cardAt, setHover, syncHover }
}
