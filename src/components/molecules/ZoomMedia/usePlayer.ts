import { useCallback, useEffect, useRef } from 'react'
import { readSeconds, toSeconds } from '../../../lib/tokens'

function createPlayer(src: string, poster?: string, start?: number) {
  const video = Object.assign(document.createElement('video'), { muted: true, loop: true, playsInline: true, preload: 'auto' })
  if (poster) video.poster = poster
  video.src = src
  video.currentTime = start === undefined ? readSeconds('--video-start') : toSeconds(start)
  return video
}

export function usePlayer(src: string, poster?: string, start?: number) {
  const player = useRef<HTMLVideoElement | null>(null)

  useEffect(
    () => () => {
      player.current?.removeAttribute('src')
      player.current?.load()
      player.current = null
    },
    [src, poster, start],
  )

  return useCallback(() => (player.current ??= createPlayer(src, poster, start)), [src, poster, start])
}
