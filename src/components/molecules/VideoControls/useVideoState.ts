import { useEffect, useState } from 'react'
import { listen } from '../../../lib/dom'

const read = (video: HTMLVideoElement) => ({ playing: !video.paused, time: Math.floor(video.currentTime), duration: video.duration || 0 })

export function useVideoState(video: HTMLVideoElement) {
  const [state, setState] = useState(() => read(video))

  useEffect(() => {
    const sync = () =>
      setState((previous) => {
        const next = read(video)
        return next.playing === previous.playing && next.time === previous.time && next.duration === previous.duration ? previous : next
      })
    sync()
    return listen(video, { play: sync, pause: sync, timeupdate: sync, durationchange: sync, seeked: sync })
  }, [video])

  const setTime = (time: number) => setState((previous) => (previous.time === time ? previous : { ...previous, time }))

  return { ...state, setTime }
}
