import { useCallback, useEffect, useRef, useState, type MouseEvent, type RefObject } from 'react'
import { useI18n } from '../../../i18n/useI18n'
import type { MediaKind } from '../../../lib/caseMedia'
import { cx } from '../../../lib/cx'
import { readText, readToken } from '../../../lib/tokens'
import { Icon } from '../../atoms/Icon/Icon'
import { MediaViewer, type MediaSource } from '../MediaViewer/MediaViewer'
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
type Opened = { source: MediaSource; keyboard: boolean }

function usePreload(video: RefObject<HTMLVideoElement | null>, enabled: boolean) {
  useEffect(() => {
    const element = video.current
    if (!enabled || !element) return
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        element.preload = 'metadata'
        observer.disconnect()
      },
      { rootMargin: `${readText('--video-preload-margin')} 0px` },
    )
    observer.observe(element)
    return () => observer.disconnect()
  }, [video, enabled])
}

const whenLoaded = (video: HTMLVideoElement) =>
  new Promise<void>((resolve) => {
    if (video.videoWidth > 0) return resolve()
    video.addEventListener('loadedmetadata', () => resolve(), { once: true })
    video.preload = 'metadata'
  })

export function ZoomMedia({ src, poster, alt, kind = 'image', className, backdrop, dim, lazy }: ZoomMediaProps) {
  const { dictionary } = useI18n()
  const trigger = useRef<HTMLButtonElement>(null)
  const image = useRef<HTMLImageElement>(null)
  const video = useRef<HTMLVideoElement>(null)
  const [opened, setOpened] = useState<Opened | null>(null)
  const keyboard = opened?.keyboard ?? false
  const isVideo = kind === 'video'
  const size = readToken('--size-viewer-close')

  usePreload(video, isVideo)

  const open = (event: MouseEvent) => {
    const keyboard = event.detail === 0
    if (video.current) {
      const element = video.current
      whenLoaded(element).then(() => setOpened({ source: element, keyboard }))
    } else if (image.current && image.current.naturalWidth > 0) setOpened({ source: image.current, keyboard })
  }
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
            <video ref={video} className={styles.media} src={src} poster={poster} aria-label={alt} muted playsInline preload="none" />
            <span className={styles.play}>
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
          keyboard={opened.keyboard}
          backdrop={backdrop}
          dim={dim}
          src={src}
          alt={alt}
          onClosed={closed}
        />
      )}
    </>
  )
}
