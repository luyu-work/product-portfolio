import { useEffect, useRef, useState, type PointerEvent, type RefObject } from 'react'
import { useElapsed } from '../../../hooks/useElapsed'
import { combine, listen } from '../../../lib/dom'
import { stopSmoothScroll } from '../../../lib/scroll'
import { readToken } from '../../../lib/tokens'

function measure() {
  const viewport = window.innerHeight
  const total = document.documentElement.scrollHeight
  if (total <= viewport) return null
  const inset = readToken('--space-16')
  const length = viewport - inset * 2
  const thumb = Math.max((viewport / total) * length, readToken('--size-scrollbar-min-thumb'))
  const track = length - thumb
  const scrollable = total - viewport
  return { thumb, inset, track, scrollable, ratio: scrollable / track }
}

function useMetrics() {
  const [metrics, setMetrics] = useState<ReturnType<typeof measure>>(null)

  useEffect(() => {
    const update = () => setMetrics(measure())
    update()
    const observer = new ResizeObserver(update)
    observer.observe(document.documentElement)
    observer.observe(document.body)
    return combine(listen(window, { resize: update }), () => observer.disconnect())
  }, [])

  return metrics
}

function useThumbPosition(hit: RefObject<HTMLElement | null>, metrics: ReturnType<typeof measure>, ready: boolean) {
  useEffect(() => {
    if (!metrics || !ready) return
    const place = () => {
      const top = metrics.inset + (Math.min(window.scrollY, metrics.scrollable) / metrics.scrollable) * metrics.track
      hit.current?.style.setProperty('--thumb-top', `${top}px`)
    }
    place()
    return listen(window, { scroll: place }, { passive: true })
  }, [hit, metrics, ready])
}

function useThumbDrag(ratio: number) {
  const drag = useRef<{ startY: number; startScroll: number } | null>(null)
  const release = () => {
    drag.current = null
  }
  return {
    onPointerDown(event: PointerEvent) {
      stopSmoothScroll()
      event.currentTarget.setPointerCapture(event.pointerId)
      drag.current = { startY: event.clientY, startScroll: window.scrollY }
    },
    onPointerMove(event: PointerEvent) {
      const state = drag.current
      if (state) window.scrollTo({ top: state.startScroll + (event.clientY - state.startY) * ratio })
    },
    onPointerUp: release,
    onPointerCancel: release,
  }
}

export function useScrollbar() {
  const hit = useRef<HTMLDivElement>(null)
  const metrics = useMetrics()
  const ready = useElapsed(() => readToken('--delay-scrollbar'))
  useThumbPosition(hit, metrics, ready)
  const handlers = useThumbDrag(metrics?.ratio ?? 0)
  return { hit, thumb: ready ? metrics?.thumb : undefined, handlers }
}
