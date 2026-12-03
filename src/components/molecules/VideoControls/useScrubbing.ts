import { useEffect, useRef, type KeyboardEvent, type PointerEvent as ReactPointerEvent, type RefObject } from 'react'
import { combine, listen } from '../../../lib/dom'
import { clamp } from '../../../lib/math'
import { readSeconds, readToken } from '../../../lib/tokens'
import { paintProgress, seekVideo, writeValue } from './video'

const DIRECTIONS: Record<string, number> = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }

type Scrubbing = {
  video: HTMLVideoElement
  seek: RefObject<HTMLInputElement | null>
  bar: RefObject<HTMLDivElement | null>
  rail: RefObject<HTMLSpanElement | null>
  duration: number
  onTime: (time: number) => void
}

export function useScrubbing({ video, seek, bar, rail, duration, onTime }: Scrubbing) {
  const scrubbing = useRef(false)
  const pending = useRef<number | null>(null)
  const release = useRef(() => {})

  useEffect(() => {
    const detach = listen(video, {
      seeked: () => {
        if (pending.current === null) return
        seekVideo(video, pending.current)
        pending.current = null
      },
    })
    return combine(detach, () => release.current())
  }, [video])

  const seekTo = (time: number) => {
    if (video.seeking) pending.current = time
    else seekVideo(video, time)
  }

  const show = (value: number) => {
    const time = clamp(value, 0, duration)
    writeValue(seek.current, time)
    paintProgress(bar.current, time, duration)
    onTime(Math.floor(time))
    return time
  }

  const scrubTo = (value: number) => seekTo(show(value))

  const startScrub = (event: ReactPointerEvent, revealed: boolean) => {
    if (!event.isPrimary || event.button !== 0) return
    event.preventDefault()
    if (event.pointerType === 'mouse') seek.current?.focus({ preventScroll: true, focusVisible: false } as FocusOptions)
    release.current()
    const { pointerId, clientX: origin } = event
    const slop = readToken('--viewer-slop')
    let resume = false
    let target: number | null = null

    const follow = (x: number) => {
      const box = rail.current!.getBoundingClientRect()
      target = show(((x - box.left) / box.width) * duration)
    }
    const engage = (x: number) => {
      scrubbing.current = true
      resume = !video.paused
      video.pause()
      follow(x)
    }
    const move = (next: PointerEvent) => {
      if (next.pointerId !== pointerId) return
      if (scrubbing.current) follow(next.clientX)
      else if (Math.abs(next.clientX - origin) > slop) engage(next.clientX)
    }
    const finish = (next?: PointerEvent) => {
      if (next && next.pointerId !== pointerId) return
      detach()
      release.current = () => {}
      if (!scrubbing.current) return
      scrubbing.current = false
      if (target !== null) seekTo(target)
      if (resume) video.play().catch(() => {})
    }
    const detach = listen(window, { pointermove: move, pointerup: finish, pointercancel: finish })
    release.current = () => {
      detach()
      scrubbing.current = false
    }
    if (revealed) engage(origin)
  }

  const onSeekKey = (event: KeyboardEvent) => {
    const direction = DIRECTIONS[event.key]
    if (!direction) return
    event.preventDefault()
    scrubTo(video.currentTime + direction * readSeconds('--viewer-seek-step'))
  }

  return { scrubbing, scrubTo, startScrub, onSeekKey }
}
