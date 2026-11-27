import { useImperativeHandle, useLayoutEffect, useRef, type ForwardedRef, type MutableRefObject, type PointerEvent } from 'react'
import gsap from 'gsap'
import { CLICK_MAX_MS, DRAG_START, RUBBER, SNAP, WHEEL_IDLE_MS } from './config'
import type { CarouselHandle, DragState, Geometry, Runtime } from './types'

type InputApi = {
  render: () => void
  syncHover: () => void
  setHover: (card: number) => void
  dragging: (on: boolean) => void
  cardAt: (clientX: number, clientY: number) => number
  open: (card: number) => void
}

export function useCarouselInput(
  { sceneRef, state, interactive, tween }: Runtime,
  { max, snaps }: Geometry,
  handle: ForwardedRef<CarouselHandle>,
  pointer: MutableRefObject<{ x: number; y: number } | null>,
  drag: MutableRefObject<DragState | null>,
  { render, syncHover, setHover, dragging, cardAt, open }: InputApi,
) {
  const wheelTimer = useRef(0)

  const clamp = (value: number) => Math.min(Math.max(value, 0), max)
  const nearestSnap = (value: number) => snaps.reduce((best, snap) => (Math.abs(snap - value) < Math.abs(best - value) ? snap : best), snaps[0] ?? 0)

  const moveTo = (target: number) => {
    tween.current?.kill()
    tween.current = gsap.to(state.current, {
      offset: target,
      duration: SNAP.duration,
      ease: SNAP.ease,
      onUpdate: () => {
        render()
        syncHover()
      },
    })
  }

  const step = (direction: 1 | -1) => {
    if (!interactive.current) return
    const current = nearestSnap(state.current.offset)
    const target = direction === 1 ? snaps.find((snap) => snap > current + 1) : [...snaps].reverse().find((snap) => snap < current - 1)
    if (target !== undefined) moveTo(target)
  }

  useImperativeHandle(handle, () => ({ step }))

  const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (!interactive.current) return
    if (event.pointerType === 'mouse' && event.button !== 0) return
    drag.current = {
      startX: event.clientX,
      base: state.current.offset,
      moved: false,
      lastX: event.clientX,
      lastTime: performance.now(),
      velocity: 0,
      startTime: performance.now(),
    }
  }

  const resist = (value: number) => (value < 0 ? value * RUBBER : value > max ? max + (value - max) * RUBBER : value)

  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (event.pointerType === 'mouse') {
      pointer.current = { x: event.clientX, y: event.clientY }
      syncHover()
    }
    const info = drag.current
    if (!info) return
    if (!info.moved && Math.abs(event.clientX - info.startX) < DRAG_START) return
    if (!info.moved) {
      info.moved = true
      tween.current?.kill()
      info.startX = event.clientX
      info.base = state.current.offset
      event.currentTarget.setPointerCapture(event.pointerId)
      dragging(true)
    }
    state.current.offset = resist(info.base - (event.clientX - info.startX))
    const now = performance.now()
    info.velocity = (-(event.clientX - info.lastX) / Math.max(now - info.lastTime, 1)) * 1000
    info.lastX = event.clientX
    info.lastTime = now
    render()
  }

  const onPointerLeave = () => {
    pointer.current = null
    if (!drag.current?.moved) setHover(-1)
  }

  const onPointerUp = (event: PointerEvent<HTMLDivElement>) => {
    const info = drag.current
    endDrag()
    if (!info || info.moved || performance.now() - info.startTime > CLICK_MAX_MS) return
    const card = cardAt(event.clientX, event.clientY)
    if (card >= 0) open(card)
  }

  const endDrag = () => {
    const info = drag.current
    drag.current = null
    if (!info?.moved) return
    dragging(false)
    moveTo(nearestSnap(clamp(state.current.offset + info.velocity * SNAP.throw)))
  }

  useLayoutEffect(() => {
    const scene = sceneRef.current
    if (!scene) return
    const onWheel = (event: WheelEvent) => {
      if (Math.abs(event.deltaX) <= Math.abs(event.deltaY)) return
      event.preventDefault()
      if (!interactive.current) return
      tween.current?.kill()
      state.current.offset = clamp(state.current.offset + event.deltaX)
      render()
      syncHover()
      window.clearTimeout(wheelTimer.current)
      wheelTimer.current = window.setTimeout(() => moveTo(nearestSnap(state.current.offset)), WHEEL_IDLE_MS)
    }
    scene.addEventListener('wheel', onWheel, { passive: false })
    return () => scene.removeEventListener('wheel', onWheel)
  }, [max, snaps])

  return { onPointerDown, onPointerMove, onPointerLeave, onPointerUp, onPointerCancel: endDrag }
}
