import { useCallback, useEffect, useRef } from 'react'
import { combine, listen } from '../../../lib/dom'

type NativeVideo = HTMLVideoElement & { webkitEnterFullscreen?: () => void }

function enterNative(video: NativeVideo) {
  const stop = () => {
    detach()
    video.controls = false
  }
  const leave = () => {
    if (document.fullscreenElement !== video) stop()
  }
  const resume = () => {
    stop()
    video.play().catch(() => {})
  }
  const detach = combine(listen(document, { fullscreenchange: leave }), listen(video, { webkitendfullscreen: resume }))
  video.controls = true
  if (video.requestFullscreen) video.requestFullscreen().catch(stop)
  else video.webkitEnterFullscreen?.()
  return stop
}

export function useNativePlayer(video?: HTMLVideoElement) {
  const leave = useRef<() => void>(undefined)

  useEffect(() => () => leave.current?.(), [video])

  return useCallback(() => {
    if (!video) return
    leave.current?.()
    leave.current = enterNative(video)
  }, [video])
}
