import { useEffect, useRef, type KeyboardEvent, type RefObject } from 'react'
import { listen } from '../../../lib/dom'
import { clamp } from '../../../lib/math'
import { readSeconds } from '../../../lib/tokens'
import { paintProgress, seekVideo } from './video'

const DIRECTIONS: Record<string, number> = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }

type Scrubbing = { video: HTMLVideoElement; seek: RefObject<HTMLInputElement | null>; duration: number; onTime: (time: number) => void }

export function useScrubbing({ video, seek, duration, onTime }: Scrubbing) {
  const scrubbing = useRef(false)
  const pending = useRef<number | null>(null)
  const target = useRef<number | null>(null)

  useEffect(
    () =>
      listen(video, {
        seeked: () => {
          if (pending.current === null) return
          seekVideo(video, pending.current)
          pending.current = null
        },
      }),
    [video],
  )

  const seekTo = (time: number) => {
    if (video.seeking) pending.current = time
    else seekVideo(video, time)
  }

  const scrubTo = (value: number) => {
    const time = clamp(value, 0, duration)
    paintProgress(seek.current, time, duration)
    onTime(Math.floor(time))
    if (scrubbing.current) target.current = time
    else seekTo(time)
  }

  const startScrub = () => {
    const resume = !video.paused
    scrubbing.current = true
    video.pause()
    const finish = () => {
      scrubbing.current = false
      if (target.current !== null) seekTo(target.current)
      target.current = null
      if (resume) video.play().catch(() => {})
    }
    window.addEventListener('pointerup', finish, { once: true })
  }

  const onSeekKey = (event: KeyboardEvent) => {
    const direction = DIRECTIONS[event.key]
    if (!direction) return
    event.preventDefault()
    scrubTo(video.currentTime + direction * readSeconds('--viewer-seek-step'))
  }

  return { scrubbing, scrubTo, startScrub, onSeekKey }
}
