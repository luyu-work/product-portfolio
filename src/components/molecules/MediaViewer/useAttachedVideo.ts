import { useLayoutEffect, type RefObject } from 'react'

export function useAttachedVideo(stage: RefObject<HTMLElement | null>, video: HTMLVideoElement | undefined, className: string, label: string) {
  useLayoutEffect(() => {
    if (!video || !stage.current) return
    video.setAttribute('class', className)
    video.setAttribute('aria-label', label)
    stage.current.append(video)
    return () => {
      video.pause()
      video.remove()
      video.removeAttribute('class')
      video.removeAttribute('style')
    }
  }, [stage, video, className, label])
}
