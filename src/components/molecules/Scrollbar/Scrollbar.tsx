import { useEffect, useRef, useState, type CSSProperties, type PointerEvent } from 'react'
import { stopSmoothScroll } from '../../../hooks/useSmoothScroll'
import { readToken } from '../../../lib/tokens'
import styles from './Scrollbar.module.css'

type Metrics = { thumb: number; inset: number; track: number; scrollable: number; ratio: number }

type DragState = { startY: number; startScroll: number; ratio: number }

function measure(): Metrics | null {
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

export function Scrollbar() {
  const [metrics, setMetrics] = useState<Metrics | null>(null)
  const hit = useRef<HTMLDivElement>(null)
  const drag = useRef<DragState | null>(null)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    const timer = setTimeout(() => setReady(true), readToken('--delay-scrollbar'))
    return () => clearTimeout(timer)
  }, [])

  useEffect(() => {
    const update = () => setMetrics(measure())
    update()
    window.addEventListener('resize', update)
    const observer = new ResizeObserver(update)
    observer.observe(document.documentElement)
    observer.observe(document.body)
    return () => {
      window.removeEventListener('resize', update)
      observer.disconnect()
    }
  }, [])

  useEffect(() => {
    if (!metrics || !ready) return
    const place = () => {
      const top = metrics.inset + (Math.min(window.scrollY, metrics.scrollable) / metrics.scrollable) * metrics.track
      hit.current?.style.setProperty('--thumb-top', `${top}px`)
    }
    place()
    window.addEventListener('scroll', place, { passive: true })
    return () => window.removeEventListener('scroll', place)
  }, [metrics, ready])

  if (!metrics || !ready) return null

  const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    stopSmoothScroll()
    event.currentTarget.setPointerCapture(event.pointerId)
    drag.current = { startY: event.clientY, startScroll: window.scrollY, ratio: metrics.ratio }
  }
  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    const state = drag.current
    if (!state) return
    window.scrollTo({ top: state.startScroll + (event.clientY - state.startY) * state.ratio })
  }
  const onPointerUp = () => {
    drag.current = null
  }

  return (
    <div className={styles.scrollbar} aria-hidden="true">
      <div
        ref={hit}
        className={styles.hit}
        style={{ '--thumb-height': `${metrics.thumb}px` } as CSSProperties}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
      >
        <div className={styles.thumb} />
      </div>
    </div>
  )
}
