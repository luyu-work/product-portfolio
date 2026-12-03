import { useCallback, useRef, useState } from 'react'

export function useStillFrame(src: string) {
  const frame = useRef<HTMLCanvasElement>(null)
  const [captured, setCaptured] = useState<string | null>(null)

  const capture = useCallback(
    (video: HTMLVideoElement) => {
      const canvas = frame.current
      const context = canvas?.getContext('2d')
      if (!canvas || !context || video.readyState < HTMLMediaElement.HAVE_CURRENT_DATA) return
      canvas.width = video.videoWidth
      canvas.height = video.videoHeight
      context.clearRect(0, 0, canvas.width, canvas.height)
      context.drawImage(video, 0, 0)
      setCaptured(src)
    },
    [src],
  )

  return { frame, filled: captured === src, capture }
}
