import { useLayoutEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { getSmoothScroll } from '../../../hooks/useSmoothScroll'
import { useI18n } from '../../../i18n/useI18n'
import { cx } from '../../../lib/cx'
import { readToken } from '../../../lib/tokens'
import { Icon } from '../../atoms/Icon/Icon'
import { VideoControls } from '../VideoControls/VideoControls'
import { createViewer, type Viewer } from './viewer'
import styles from './MediaViewer.module.css'

const SECONDS = 1000

export type MediaSource = HTMLImageElement | HTMLVideoElement

type MediaViewerProps = {
  source: MediaSource
  keyboard: boolean
  backdrop?: boolean
  dim?: boolean
  src: string
  alt: string
  onClosed: () => void
}

const naturalOf = (media: MediaSource) =>
  media instanceof HTMLVideoElement ? { width: media.videoWidth, height: media.videoHeight } : { width: media.naturalWidth, height: media.naturalHeight }

const settled = (video: HTMLVideoElement, event: string) =>
  new Promise<void>((resolve) => {
    video.addEventListener(event, () => resolve(), { once: true })
    video.addEventListener('error', () => resolve(), { once: true })
  })

const nextFrame = () => new Promise<void>((resolve) => requestAnimationFrame(() => resolve()))

async function seekTo(video: HTMLVideoElement, time: number) {
  if (video.readyState < HTMLMediaElement.HAVE_METADATA) await settled(video, 'loadedmetadata')
  if (video.currentTime === time && video.readyState >= HTMLMediaElement.HAVE_CURRENT_DATA) return
  const seeked = settled(video, 'seeked')
  video.currentTime = time
  await seeked
  await nextFrame()
}

const seekWithin = (video: HTMLVideoElement, time: number) =>
  Promise.race([seekTo(video, time), new Promise<void>((resolve) => setTimeout(resolve, readToken('--viewer-video-wait')))])

export function MediaViewer({ source, keyboard, backdrop, dim = false, src, alt, onClosed }: MediaViewerProps) {
  const { dictionary } = useI18n()
  const layer = useRef<HTMLDivElement>(null)
  const overlay = useRef<HTMLDivElement>(null)
  const stage = useRef<HTMLDivElement>(null)
  const image = useRef<HTMLImageElement>(null)
  const video = useRef<HTMLVideoElement>(null)
  const close = useRef<HTMLButtonElement>(null)
  const controls = useRef<HTMLDivElement>(null)
  const viewer = useRef<Viewer | null>(null)
  const closed = useRef(onClosed)
  const [opened, setOpened] = useState(false)
  const isVideo = source instanceof HTMLVideoElement

  useLayoutEffect(() => {
    closed.current = onClosed
  })

  useLayoutEffect(() => {
    let instance: Viewer | null = null
    let active = true
    const scroll = getSmoothScroll()
    scroll?.stop()

    const start = () => {
      if (!active) return
      const media = video.current ?? image.current!
      const elements = { layer: layer.current!, overlay: overlay.current!, stage: stage.current!, image: media, close: close.current!, controls: controls.current }
      instance = createViewer(elements, {
        source,
        natural: naturalOf(source),
        dim,
        settling: styles.settling,
        entrance: source instanceof HTMLVideoElement ? 'fade' : 'flight',
        onOpened: () => {
          if (!active || !video.current) return
          setOpened(true)
          video.current.play().catch(() => {})
        },
        onClosing: () => {
          if (!(source instanceof HTMLVideoElement) || !video.current) return
          video.current.pause()
          return seekWithin(source, video.current.currentTime)
        },
        onClosed: () => closed.current(),
      })
      viewer.current = instance
      const focusTarget = keyboard ? elements.close : elements.layer
      focusTarget.focus({ preventScroll: true })
    }

    if (source instanceof HTMLVideoElement && video.current) {
      const element = video.current
      element.muted = true
      seekWithin(element, source.currentTime || readToken('--video-poster-time') / SECONDS).then(start)
    } else start()

    return () => {
      active = false
      instance?.destroy()
      scroll?.start()
    }
  }, [source, keyboard, dim])

  const size = readToken('--size-viewer-close')
  const mediaClass = cx(styles.image, backdrop && styles.backdrop)

  return createPortal(
    <div ref={layer} className={styles.layer} role="dialog" aria-modal="true" aria-label={alt} tabIndex={-1}>
      <div ref={overlay} className={styles.overlay} />
      <div ref={stage} className={styles.stage}>
        {isVideo ? (
          <video ref={video} className={mediaClass} src={src} aria-label={alt} muted loop playsInline preload="auto" />
        ) : (
          <img ref={image} className={mediaClass} src={src} alt={alt} draggable={false} />
        )}
      </div>
      {isVideo && (
        <div ref={controls} className={styles.controls}>
          {opened && video.current && layer.current && <VideoControls video={video.current} surface={layer.current} />}
        </div>
      )}
      <button ref={close} className={styles.close} type="button" aria-label={dictionary.study.close} onClick={() => viewer.current?.close()}>
        <Icon name="close" frame={{ width: size, height: size }} />
      </button>
    </div>,
    document.body,
  )
}
