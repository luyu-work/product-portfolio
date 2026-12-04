import { useEffect, useRef, useState, type RefObject } from 'react'
import { combine, listen } from '../../../lib/dom'
import { readToken } from '../../../lib/tokens'
import { togglePlayback } from './video'

const isControl = (target: EventTarget | null) => target instanceof Element && target.closest('button, input') !== null

export function useAutoHide(video: HTMLVideoElement, surface: HTMLElement, scrubbing: RefObject<boolean>) {
  const root = useRef<HTMLDivElement>(null)
  const hovered = useRef(false)
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const delay = readToken('--delay-viewer-controls')
    let timer = 0
    const held = () => hovered.current || scrubbing.current || root.current?.querySelector(':focus-visible') != null
    const hide = () => (held() ? schedule() : setVisible(false))
    const schedule = () => {
      clearTimeout(timer)
      timer = window.setTimeout(hide, delay)
    }
    const show = () => {
      setVisible(true)
      schedule()
    }
    const onKey = (event: KeyboardEvent) => {
      show()
      if (event.key !== ' ' || document.fullscreenElement || isControl(event.target)) return
      event.preventDefault()
      togglePlayback(video)
    }
    const appear = requestAnimationFrame(show)
    return combine(listen(surface, { pointermove: show, pointerdown: show }), listen(window, { keydown: onKey }), () => {
      clearTimeout(timer)
      cancelAnimationFrame(appear)
    })
  }, [video, surface, scrubbing])

  const hover = (value: boolean) => (event: { pointerType: string }) => {
    if (event.pointerType === 'mouse') hovered.current = value
  }

  return { root, visible, onPointerEnter: hover(true), onPointerLeave: hover(false) }
}
