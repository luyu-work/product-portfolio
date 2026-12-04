import { useEffectEvent, useImperativeHandle, useLayoutEffect, useRef, type PointerEvent, type Ref, type RefObject } from 'react'
import gsap from 'gsap'
import { listen } from '../../../lib/dom'
import { clamp } from '../../../lib/math'
import { CLICK_MAX_MS, DRAG_START, RUBBER, SNAP, WHEEL_IDLE_MS, WHEEL_TAKEOVER } from './config'
import { nearestSnap } from './geometry'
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
  { sceneRef, stateRef, interactiveRef, tweenRef, movingRef }: Runtime,
  { max, snaps }: Geometry,
  handle: Ref<CarouselHandle> | undefined,
  pointerRef: RefObject<{ x: number; y: number } | null>,
  dragRef: RefObject<DragState | null>,
  { render, syncHover, setHover, dragging, cardAt, open }: InputApi,
) {
  const wheelTimer = useRef(0)
  const returningRef = useRef(false)
  const pushRef = useRef(0)

  const bounded = (value: number) => clamp(value, 0, max)
  const snapped = (value: number) => nearestSnap(snaps, value)
  const away = (value: number, target: number) => Math.abs(value - target) >= SNAP.hoverGap

  const settle = () => {
    movingRef.current = false
    syncHover()
  }

  const moveTo = (target: number, duration: number = SNAP.duration) => {
    tweenRef.current?.kill()
    if (Math.abs(stateRef.current.offset - target) < 0.5) {
      stateRef.current.offset = target
      render()
      settle()
      return
    }
    movingRef.current = away(stateRef.current.offset, target)
    syncHover()
    returningRef.current = true
    pushRef.current = 0
    tweenRef.current = gsap.to(stateRef.current, {
      offset: target,
      duration,
      ease: SNAP.ease,
      onUpdate: () => {
        render()
        if (movingRef.current && Math.abs(stateRef.current.offset - target) < SNAP.hoverGap) settle()
      },
      onComplete: () => {
        returningRef.current = false
        settle()
      },
      onInterrupt: () => {
        returningRef.current = false
        movingRef.current = false
      },
    })
  }

  const step = (direction: 1 | -1) => {
    if (!interactiveRef.current) return
    const current = snapped(stateRef.current.offset)
    const target = direction === 1 ? snaps.find((snap) => snap > current + 1) : snaps.findLast((snap) => snap < current - 1)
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
    moveTo(snapped(bounded(stateRef.current.offset + info.velocity * SNAP.throw)))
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
    pushRef.current = returningRef.current ? pushRef.current + event.deltaX : event.deltaX
    if (returningRef.current && Math.abs(pushRef.current) < WHEEL_TAKEOVER) return
    const moving = movingRef.current
    const rest = snapped(stateRef.current.offset)
    tweenRef.current?.kill()
    stateRef.current.offset = bounded(stateRef.current.offset + pushRef.current)
    movingRef.current = moving || away(stateRef.current.offset, rest)
    render()
    syncHover()
    window.clearTimeout(wheelTimer.current)
    wheelTimer.current = window.setTimeout(() => moveTo(snapped(stateRef.current.offset), SNAP.wheelDuration), WHEEL_IDLE_MS)
  })

  useLayoutEffect(() => {
    const scene = sceneRef.current
    if (!scene) return
    return listen(scene, { wheel: (event: WheelEvent) => wheel(event) }, { passive: false })
  }, [sceneRef])

  return { onPointerDown, onPointerMove, onPointerLeave, onPointerUp, onPointerCancel: endDrag }
}
