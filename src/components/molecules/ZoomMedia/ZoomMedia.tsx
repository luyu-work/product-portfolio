import { useCallback, useEffect, useRef, useState, type MouseEvent, type RefObject } from 'react'
import { useI18n } from '../../../i18n/useI18n'
import type { MediaKind } from '../../../lib/caseMedia'
import { cx } from '../../../lib/cx'
import { readText, readToken } from '../../../lib/tokens'
import { Icon } from '../../atoms/Icon/Icon'
import { MediaViewer, type MediaSize } from '../MediaViewer/MediaViewer'
import styles from './ZoomMedia.module.css'

type ZoomMediaProps = {
  src: string
  poster?: string
  alt: string
  kind?: MediaKind
  className?: string
  backdrop?: boolean
  dim?: boolean
  lazy?: boolean
}
type Opened = { source: HTMLElement; natural: MediaSize; keyboard: boolean }

const SECONDS = 1000

function createPlayer(src: string, poster?: string) {
  const video = document.createElement('video')
  video.muted = true
  video.loop = true
  video.playsInline = true
  video.preload = 'metadata'
  if (poster) video.poster = poster
  video.src = src
  video.currentTime = readToken('--video-poster-time') / SECONDS
  return video
}

function usePlayer(src: string, poster: string | undefined, enabled: boolean) {
  const player = useRef<HTMLVideoElement | null>(null)
  const get = useCallback(() => {
    if (!player.current) player.current = createPlayer(src, poster)
    return player.current
  }, [src, poster])

  useEffect(() => {
    return () => {
      player.current?.removeAttribute('src')
      player.current?.load()
      player.current = null
    }
  }, [src, poster])

  const warm = useCallback(() => {
    if (enabled) get().preload = 'auto'
  }, [enabled, get])

  return { get, warm }
}

function useNearViewport(target: RefObject<HTMLElement | null>, enabled: boolean, onNear: () => void) {
  useEffect(() => {
    const element = target.current
    if (!enabled || !element) return
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        onNear()
        observer.disconnect()
      },
      { rootMargin: `${readText('--video-preload-margin')} 0px` },
    )
    observer.observe(element)
    return () => observer.disconnect()
  }, [target, enabled, onNear])
}

export function ZoomMedia({ src, poster, alt, kind = 'image', className, backdrop, dim, lazy }: ZoomMediaProps) {
  const { dictionary } = useI18n()
  const trigger = useRef<HTMLButtonElement>(null)
  const image = useRef<HTMLImageElement>(null)
  const still = useRef<HTMLSpanElement>(null)
  const frame = useRef<HTMLCanvasElement>(null)
  const [opened, setOpened] = useState<Opened | null>(null)
  const [captured, setCaptured] = useState(false)
  const keyboard = opened?.keyboard ?? false
  const isVideo = kind === 'video'
  const size = readToken('--size-viewer-close')
  const player = usePlayer(src, poster, isVideo)
  const preload = useCallback(() => player.get(), [player])

  useNearViewport(still, isVideo, preload)
  useEffect(() => setCaptured(false), [src])

  const open = (event: MouseEvent) => {
    const keyboard = event.detail === 0
    const picture = image.current
    if (!picture || picture.naturalWidth === 0) return
    const video = isVideo ? player.get() : null
    if (video) video.preload = 'auto'
    const natural = video?.videoWidth ? { width: video.videoWidth, height: video.videoHeight } : { width: picture.naturalWidth, height: picture.naturalHeight }
    setOpened({ source: isVideo && still.current ? still.current : picture, natural, keyboard })
  }

  const capture = useCallback((video: HTMLVideoElement) => {
    const canvas = frame.current
    const context = canvas?.getContext('2d')
    if (!canvas || !context || video.readyState < HTMLMediaElement.HAVE_CURRENT_DATA) return
    canvas.width = video.videoWidth
    canvas.height = video.videoHeight
    context.clearRect(0, 0, canvas.width, canvas.height)
    context.drawImage(video, 0, 0)
    setCaptured(true)
  }, [])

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
        onPointerEnter={isVideo ? player.warm : undefined}
        onFocus={isVideo ? player.warm : undefined}
      >
        {isVideo ? (
          <>
            <span ref={still} className={cx(styles.still, dim && styles.dim)}>
              <img ref={image} className={styles.media} src={poster} alt="" draggable={false} decoding="async" />
              <canvas ref={frame} className={cx(styles.frame, !captured && styles.empty)} aria-hidden="true" />
            </span>
            <span className={cx(styles.play, opened && styles.away)}>
              <Icon name="play" frame={{ width: size, height: size }} />
            </span>
          </>
        ) : (
          <img ref={image} className={styles.media} src={src} alt={alt} loading={lazy ? 'lazy' : undefined} decoding="async" />
        )}
      </button>
      {opened && (
        <MediaViewer
          source={opened.source}
          natural={opened.natural}
          video={isVideo ? player.get() : undefined}
          keyboard={opened.keyboard}
          backdrop={backdrop}
          dim={dim}
          src={src}
          alt={alt}
          onCapture={capture}
          onClosed={closed}
        />
      )}
    </>
  )
}
