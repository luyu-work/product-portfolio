import { useEffect, useState } from 'react'
import { readSeconds } from '../lib/tokens'

export function useFadeSrc(src: string | undefined) {
  const [shown, setShown] = useState(src)
  const [hidden, setHidden] = useState(false)

  useEffect(() => {
    if (src === shown) return
    let live = true
    setHidden(true)
    const wait = new Promise((resolve) => setTimeout(resolve, readSeconds('--duration-image-fade') * 1000))
    const loader = new Image()
    loader.src = src ?? ''
    const ready = loader.decode().catch(() => undefined)
    void Promise.all([wait, ready]).then(() => {
      if (!live) return
      setShown(src)
      setHidden(false)
    })
    return () => {
      live = false
    }
  }, [src, shown])

  return { src: shown, 'data-fading': hidden || undefined }
}
