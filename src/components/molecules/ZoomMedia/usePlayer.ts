import { useCallback, useEffect, useRef } from 'react'
import { readSeconds, toSeconds } from '../../../lib/tokens'

function createPlayer(src: string, time: number, poster?: string) {
  const video = Object.assign(document.createElement('video'), { muted: true, loop: true, playsInline: true, preload: 'auto' })
  if (poster) video.poster = poster
  video.src = src
  video.currentTime = time
  return video
}

export function usePlayer(src: string, poster?: string, start?: number) {
  const player = useRef<HTMLVideoElement | null>(null)
  const resume = useRef<number | undefined>(undefined)

  const dispose = useCallback(() => {
    player.current?.removeAttribute('src')
    player.current?.load()
    player.current = null
  }, [])

  useEffect(
    () => () => {
      dispose()
      resume.current = undefined
    },
    [src, poster, start, dispose],
  )

  const get = useCallback(() => (player.current ??= createPlayer(src, resume.current ?? (start === undefined ? readSeconds('--video-start') : toSeconds(start)), poster)), [src, poster, start])

  const renew = useCallback(() => {
    if (!player.current) return
    resume.current = player.current.currentTime
    dispose()
  }, [dispose])

  return [get, renew] as const
}
