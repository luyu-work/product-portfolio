import { useEffect, useRef, useState, type CSSProperties, type PointerEvent } from 'react'
import { readToken } from '../../../lib/tokens'
import styles from './Scrollbar.module.css'

type Metrics = { thumb: number; top: number; ratio: number }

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
  return { thumb, top: inset + (window.scrollY / scrollable) * track, ratio: scrollable / track }
}

export function Scrollbar() {
  const [metrics, setMetrics] = useState<Metrics | null>(null)
  const drag = useRef<DragState | null>(null)

  useEffect(() => {
    const update = () => setMetrics(measure())
    update()
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)
    const observer = new ResizeObserver(update)
    observer.observe(document.documentElement)
    observer.observe(document.body)
    return () => {
      window.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
      observer.disconnect()
    }
  }, [])

  if (!metrics) return null

  const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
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

  const style = { '--thumb-height': `${metrics.thumb}px`, '--thumb-top': `${metrics.top}px` } as CSSProperties

  return (
    <div className={styles.scrollbar} style={style} aria-hidden="true">
      <div
        className={styles.hit}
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
