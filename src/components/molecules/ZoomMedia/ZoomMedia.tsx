import { useCallback, useEffect, useRef, useState, type MouseEvent } from 'react'
import { useFadeSrc } from '../../../hooks/useFadeSrc'
import { useI18n } from '../../../i18n/useI18n'
import type { MediaKind } from '../../../lib/caseMedia'
import { cx } from '../../../lib/cx'
import { readSeconds, readToken, toSeconds } from '../../../lib/tokens'
import { Icon } from '../../atoms/Icon/Icon'
import type { Crop } from '../MediaViewer/geometry'
import { MediaViewer, type MediaSize } from '../MediaViewer/MediaViewer'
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
}
type Opened = { source: HTMLElement; natural: MediaSize; crop?: Crop; cover: HTMLImageElement; keyboard: boolean }

function createPlayer(src: string, poster?: string, start?: number) {
  const video = document.createElement('video')
  video.muted = true
  video.loop = true
  video.playsInline = true
  video.preload = 'auto'
  if (poster) video.poster = poster
  video.src = src
  video.currentTime = start === undefined ? readSeconds('--video-start') : toSeconds(start)
  return video
}

function cropOf(media: HTMLElement, frame: HTMLElement): Crop {
  const outer = media.getBoundingClientRect()
  const inner = frame.getBoundingClientRect()
  const side = (value: number, size: number) => Math.max(value, 0) / size
  return {
    left: side(inner.left - outer.left, outer.width),
    top: side(inner.top - outer.top, outer.height),
    right: side(outer.right - inner.right, outer.width),
    bottom: side(outer.bottom - inner.bottom, outer.height),
  }
}

function usePlayer(src: string, poster?: string, start?: number) {
  const player = useRef<HTMLVideoElement | null>(null)
  const get = useCallback(() => {
    if (!player.current) player.current = createPlayer(src, poster, start)
    return player.current
  }, [src, poster, start])

  useEffect(() => {
    return () => {
      player.current?.removeAttribute('src')
      player.current?.load()
      player.current = null
    }
  }, [src, poster, start])

  return get
}

export function ZoomMedia({ src, poster, start, alt, kind = 'image', className, backdrop, dim, rounded, lazy }: ZoomMediaProps) {
  const { dictionary } = useI18n()
  const trigger = useRef<HTMLButtonElement>(null)
  const image = useRef<HTMLImageElement>(null)
  const still = useRef<HTMLSpanElement>(null)
  const frame = useRef<HTMLCanvasElement>(null)
  const [opened, setOpened] = useState<Opened | null>(null)
  const [captured, setCaptured] = useState<string | null>(null)
  const keyboard = opened?.keyboard ?? false
  const isVideo = kind === 'video'
  const size = readToken('--size-viewer-close')
  const player = usePlayer(src, poster, start)
  const faded = useFadeSrc(isVideo ? poster : src)

  const open = (event: MouseEvent) => {
    const keyboard = event.detail === 0
    const picture = image.current
    if (!picture || picture.naturalWidth === 0) return
    const video = isVideo ? player() : null
    const natural = video?.videoWidth ? { width: video.videoWidth, height: video.videoHeight } : { width: picture.naturalWidth, height: picture.naturalHeight }
    const source = isVideo && still.current ? still.current : picture
    const crop = isVideo && trigger.current ? cropOf(source, trigger.current) : undefined
    setOpened({ source, natural, crop, cover: picture, keyboard })
  }

  const capture = useCallback((video: HTMLVideoElement) => {
    const canvas = frame.current
    const context = canvas?.getContext('2d')
    if (!canvas || !context || video.readyState < HTMLMediaElement.HAVE_CURRENT_DATA) return
    canvas.width = video.videoWidth
    canvas.height = video.videoHeight
    context.clearRect(0, 0, canvas.width, canvas.height)
    context.drawImage(video, 0, 0)
    setCaptured(src)
  }, [src])

  const closed = useCallback(() => {
    setOpened(null)
    if (keyboard) trigger.current?.focus({ preventScroll: true })
  }, [keyboard])

  return (
    <>
      <button
        ref={trigger}
        className={cx(styles.trigger, isVideo && styles.video, className)}
        type="button"
        aria-label={isVideo ? dictionary.study.play : dictionary.study.zoom}
        onClick={open}
      >
        {isVideo ? (
          <>
            <span ref={still} className={cx(styles.still, dim && styles.dim)}>
              <img ref={image} className={styles.media} {...faded} alt="" draggable={false} loading="lazy" decoding="async" />
              <canvas ref={frame} className={cx(styles.frame, captured !== src && styles.empty)} aria-hidden="true" />
            </span>
            <span className={cx(styles.play, opened && styles.away)}>
              <Icon name="play" frame={{ width: size, height: size }} />
            </span>
          </>
        ) : (
          <img ref={image} className={styles.media} {...faded} alt={alt} loading={lazy ? 'lazy' : undefined} decoding="async" />
        )}
      </button>
      {opened && (
        <MediaViewer
          source={opened.source}
          natural={opened.natural}
          crop={opened.crop}
          video={isVideo ? player() : undefined}
          cover={opened.cover}
          keyboard={opened.keyboard}
          backdrop={backdrop}
          dim={dim}
          rounded={rounded}
          src={src}
          alt={alt}
          onCapture={capture}
          onClosed={closed}
        />
      )}
    </>
  )
}
