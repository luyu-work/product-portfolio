import { useCallback, useRef, useState, type MouseEvent } from 'react'
import { useFadeSrc } from '../../../hooks/useFadeSrc'
import { useI18n } from '../../../i18n/useI18n'
import { imageSize, type MediaKind } from '../../../lib/caseMedia'
import { cx } from '../../../lib/cx'
import { BlendImage } from '../../atoms/BlendImage/BlendImage'
import { cropOf, type Crop, type Size } from '../MediaViewer/geometry'
import { MediaViewer } from '../MediaViewer/MediaViewer'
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
  blend?: boolean
}
type Opened = { source: HTMLElement; natural: Size; crop?: Crop; cover: HTMLImageElement; keyboard: boolean }

export function ZoomMedia({ src, poster, start, alt, kind = 'image', className, backdrop, dim, rounded, lazy, cutout, blend }: ZoomMediaProps) {
  const { study } = useI18n().dictionary
  const trigger = useRef<HTMLButtonElement>(null)
  const image = useRef<HTMLImageElement>(null)
  const still = useRef<HTMLSpanElement>(null)
  const [opened, setOpened] = useState<Opened | null>(null)
  const isVideo = kind === 'video'
  const player = usePlayer(src, poster, start)
  const { frame, filled, capture } = useStillFrame(src)
  const faded = useFadeSrc(isVideo ? poster : src)
  const shown = { ...faded, ...imageSize(faded.src) }
  const keyboard = opened?.keyboard ?? false

  const open = (event: MouseEvent) => {
    const picture = image.current
    if (!picture || picture.naturalWidth === 0) return
    const video = isVideo ? player() : null
    const natural = video?.videoWidth ? { width: video.videoWidth, height: video.videoHeight } : { width: picture.naturalWidth, height: picture.naturalHeight }
    const source = isVideo && still.current ? still.current : picture
    const crop = isVideo && trigger.current ? cropOf(source, trigger.current) : undefined
    setOpened({ source, natural, crop, cover: picture, keyboard: event.detail === 0 })
  }

  const closed = useCallback(() => {
    setOpened(null)
    if (keyboard) trigger.current?.focus({ preventScroll: true })
  }, [keyboard])

  return (
    <>
      <button ref={trigger} className={cx(styles.trigger, isVideo && styles.video, className)} type="button" aria-label={isVideo ? study.play : study.zoom} onClick={open}>
        {isVideo ? (
          <VideoStill stillRef={still} imageRef={image} frameRef={frame} poster={shown} filled={filled} playing={Boolean(opened)} dim={dim} mask={cutout ? faded.src : undefined} />
        ) : blend ? (
          <BlendImage ref={image} className={styles.media} src={src} alt={alt} />
        ) : (
          <img ref={image} className={styles.media} {...shown} alt={alt} loading={lazy ? 'lazy' : undefined} decoding="async" />
        )}
      </button>
      {opened && <MediaViewer {...opened} video={isVideo ? player() : undefined} backdrop={backdrop} dim={dim} rounded={rounded} src={src} alt={alt} mask={cutout ? poster : undefined} onCapture={capture} onClosed={closed} />}
    </>
  )
}
