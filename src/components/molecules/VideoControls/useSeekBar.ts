import { useEffect, type RefObject } from 'react'
import { combine, listen } from '../../../lib/dom'
import { paintProgress } from './video'

export function useSeekBar(video: HTMLVideoElement, seek: RefObject<HTMLInputElement | null>, scrubbing: RefObject<boolean>) {
  useEffect(() => {
    let frame = 0
    const tick = () => {
      const input = seek.current
      if (input && !scrubbing.current && !video.seeking) {
        input.value = String(video.currentTime)
        paintProgress(input, video.currentTime, video.duration)
      }
      frame = video.paused ? 0 : requestAnimationFrame(tick)
    }
    const wake = () => {
      cancelAnimationFrame(frame)
      tick()
    }
    wake()
    return combine(listen(video, { play: wake, pause: wake, seeked: wake, timeupdate: wake, durationchange: wake }), () => cancelAnimationFrame(frame))
  }, [video, seek, scrubbing])
}
