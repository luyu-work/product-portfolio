import { useEffectEvent, useImperativeHandle, useLayoutEffect, useRef, type ForwardedRef, type MutableRefObject, type PointerEvent } from 'react'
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
  { sceneRef, stateRef, interactiveRef, tweenRef }: Runtime,
  { max, snaps }: Geometry,
  handle: ForwardedRef<CarouselHandle>,
  pointerRef: MutableRefObject<{ x: number; y: number } | null>,
  dragRef: MutableRefObject<DragState | null>,
  { render, syncHover, setHover, dragging, cardAt, open }: InputApi,
) {
  const wheelTimer = useRef(0)

  const clamp = (value: number) => Math.min(Math.max(value, 0), max)
  const nearestSnap = (value: number) => snaps.reduce((best, snap) => (Math.abs(snap - value) < Math.abs(best - value) ? snap : best), snaps[0] ?? 0)

  const moveTo = (target: number) => {
    tweenRef.current?.kill()
    tweenRef.current = gsap.to(stateRef.current, {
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
    if (!interactiveRef.current) return
    const current = nearestSnap(stateRef.current.offset)
    const target = direction === 1 ? snaps.find((snap) => snap > current + 1) : [...snaps].reverse().find((snap) => snap < current - 1)
    if (target !== undefined) moveTo(target)
  }

  useImperativeHandle(handle, () => ({ step }))

  const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (!interactiveRef.current) return
    if (event.pointerType === 'mouse' && event.button !== 0) return
    dragRef.current = {
      startX: event.clientX,
      base: stateRef.current.offset,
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
      pointerRef.current = { x: event.clientX, y: event.clientY }
      syncHover()
    }
    const info = dragRef.current
    if (!info) return
    if (!info.moved && Math.abs(event.clientX - info.startX) < DRAG_START) return
    if (!info.moved) {
      info.moved = true
      tweenRef.current?.kill()
      info.startX = event.clientX
      info.base = stateRef.current.offset
      event.currentTarget.setPointerCapture(event.pointerId)
      dragging(true)
    }
    stateRef.current.offset = resist(info.base - (event.clientX - info.startX))
    const now = performance.now()
    info.velocity = (-(event.clientX - info.lastX) / Math.max(now - info.lastTime, 1)) * 1000
    info.lastX = event.clientX
    info.lastTime = now
    render()
  }

  const onPointerLeave = () => {
    pointerRef.current = null
    if (!dragRef.current?.moved) setHover(-1)
  }

  const endDrag = () => {
    const info = dragRef.current
    dragRef.current = null
    if (!info?.moved) return
    dragging(false)
    moveTo(nearestSnap(clamp(stateRef.current.offset + info.velocity * SNAP.throw)))
  }

  const onPointerUp = (event: PointerEvent<HTMLDivElement>) => {
    const info = dragRef.current
    endDrag()
    if (!info || info.moved || event.timeStamp - info.startTime > CLICK_MAX_MS) return
    const card = cardAt(event.clientX, event.clientY)
    if (card >= 0) open(card)
  }

  const wheel = useEffectEvent((event: WheelEvent) => {
    if (Math.abs(event.deltaX) <= Math.abs(event.deltaY)) return
    event.preventDefault()
    if (!interactiveRef.current) return
    tweenRef.current?.kill()
    stateRef.current.offset = clamp(stateRef.current.offset + event.deltaX)
    render()
    syncHover()
    window.clearTimeout(wheelTimer.current)
    wheelTimer.current = window.setTimeout(() => moveTo(nearestSnap(stateRef.current.offset)), WHEEL_IDLE_MS)
  })

  useLayoutEffect(() => {
    const scene = sceneRef.current
    if (!scene) return
    const onWheel = (event: WheelEvent) => wheel(event)
    scene.addEventListener('wheel', onWheel, { passive: false })
    return () => scene.removeEventListener('wheel', onWheel)
  }, [sceneRef])

  return { onPointerDown, onPointerMove, onPointerLeave, onPointerUp, onPointerCancel: endDrag }
}
