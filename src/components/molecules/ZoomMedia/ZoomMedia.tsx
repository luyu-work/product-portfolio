import { useCallback, useEffect, useRef, useState, type MouseEvent } from 'react'
import { useFadeSrc } from '../../../hooks/useFadeSrc'
import { useI18n } from '../../../i18n/useI18n'
import type { MediaKind } from '../../../lib/caseMedia'
import { cx } from '../../../lib/cx'
import { readToken } from '../../../lib/tokens'
import { cropOf, type Crop, type Size } from '../MediaViewer/geometry'
import { MediaViewer } from '../MediaViewer/MediaViewer'
import { playNative } from './playNative'
import { usePlayer } from './usePlayer'
import { useStillFrame } from './useStillFrame'
import { VideoStill } from './VideoStill'
import styles from './ZoomMedia.module.css'

type ZoomMediaProps = {
  src: string
  poster?: string
  start?: number
  alt: string
  kind?: MediaKind
  className?: string
  backdrop?: boolean
  dim?: boolean
  rounded?: boolean
  lazy?: boolean
  cutout?: boolean
}
type Opened = { source: HTMLElement; natural: Size; crop?: Crop; cover: HTMLImageElement; keyboard: boolean }

export function ZoomMedia({ src, poster, start, alt, kind = 'image', className, backdrop, dim, rounded, lazy, cutout }: ZoomMediaProps) {
  const { study } = useI18n().dictionary
  const trigger = useRef<HTMLButtonElement>(null)
  const image = useRef<HTMLImageElement>(null)
  const still = useRef<HTMLSpanElement>(null)
  const [opened, setOpened] = useState<Opened | null>(null)
  const isVideo = kind === 'video'
  const [player, renewPlayer] = usePlayer(src, poster, start)
  const { frame, filled, capture } = useStillFrame(src)
  const faded = useFadeSrc(isVideo ? poster : src)
  const keyboard = opened?.keyboard ?? false
  const stopNative = useRef<() => void>(undefined)

  useEffect(() => () => stopNative.current?.(), [src])

  const open = (event: MouseEvent) => {
    const picture = image.current
    if (!picture || picture.naturalWidth === 0) return
    const native = isVideo && readToken('--viewer-native-video') > 0
    if (native) {
      stopNative.current?.()
      renewPlayer()
    }
    const video = isVideo ? player() : null
    const natural = video?.videoWidth ? { width: video.videoWidth, height: video.videoHeight } : { width: picture.naturalWidth, height: picture.naturalHeight }
    const source = isVideo && still.current ? still.current : picture
    const crop = isVideo && trigger.current ? cropOf(source, trigger.current) : undefined
    const next = { source, natural, crop, cover: picture, keyboard: event.detail === 0 }
    if (!video || !native) return setOpened(next)
    stopNative.current = playNative({ video, className: styles.native, label: alt, onLeave: () => capture(video), onFail: () => setOpened(next) })
  }

  const closed = useCallback(() => {
    setOpened(null)
    if (keyboard) trigger.current?.focus({ preventScroll: true })
  }, [keyboard])

  return (
    <>
      <button ref={trigger} className={cx(styles.trigger, isVideo && styles.video, className)} type="button" aria-label={isVideo ? study.play : study.zoom} onClick={open}>
        {isVideo ? (
          <VideoStill stillRef={still} imageRef={image} frameRef={frame} poster={faded} filled={filled} playing={Boolean(opened)} dim={dim} mask={cutout ? faded.src : undefined} />
        ) : (
          <img ref={image} className={styles.media} {...faded} alt={alt} loading={lazy ? 'lazy' : undefined} decoding="async" />
        )}
      </button>
      {opened && <MediaViewer {...opened} video={isVideo ? player() : undefined} backdrop={backdrop} dim={dim} rounded={rounded} src={src} alt={alt} mask={cutout ? poster : undefined} onCapture={capture} onClosed={closed} />}
    </>
  )
}
