import { useLayoutEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { getSmoothScroll } from '../../../hooks/useSmoothScroll'
import { useI18n } from '../../../i18n/useI18n'
import { cx } from '../../../lib/cx'
import { readToken } from '../../../lib/tokens'
import { Icon } from '../../atoms/Icon/Icon'
import { VideoControls } from '../VideoControls/VideoControls'
import type { Crop } from './geometry'
import { createViewer, type Viewer } from './viewer'
import styles from './MediaViewer.module.css'

export type MediaSize = { width: number; height: number }

type MediaViewerProps = {
  source: HTMLElement
  natural: MediaSize
  crop?: Crop
  video?: HTMLVideoElement
  cover?: HTMLImageElement
  keyboard: boolean
  backdrop?: boolean
  dim?: boolean
  rounded?: boolean
  src: string
  alt: string
  onCapture?: (video: HTMLVideoElement) => void
  onClosed: () => void
}

export function MediaViewer({ source, natural, crop, video, cover, keyboard, backdrop, dim = false, rounded = true, src, alt, onCapture, onClosed }: MediaViewerProps) {
  const { dictionary } = useI18n()
  const layer = useRef<HTMLDivElement>(null)
  const overlay = useRef<HTMLDivElement>(null)
  const stage = useRef<HTMLDivElement>(null)
  const image = useRef<HTMLImageElement>(null)
  const close = useRef<HTMLButtonElement>(null)
  const controls = useRef<HTMLDivElement>(null)
  const proxy = useRef<HTMLCanvasElement>(null)
  const viewer = useRef<Viewer | null>(null)
  const closed = useRef(onClosed)
  const capture = useRef(onCapture)
  const [surface, setSurface] = useState<HTMLElement | null>(null)
  const mediaClass = cx(styles.image, backdrop && styles.backdrop)

  useLayoutEffect(() => {
    closed.current = onClosed
    capture.current = onCapture
  })

  useLayoutEffect(() => {
    if (!video || !stage.current) return
    video.setAttribute('class', mediaClass)
    video.setAttribute('aria-label', alt)
    stage.current.append(video)
    return () => {
      video.pause()
      video.remove()
      video.removeAttribute('class')
      video.removeAttribute('style')
    }
  }, [video, mediaClass, alt])

  useLayoutEffect(() => {
    let active = true
    let autoplay = 0
    const scroll = getSmoothScroll()
    scroll?.stop()
    const media = video ?? image.current!
    const elements = { layer: layer.current!, overlay: overlay.current!, stage: stage.current!, image: media, close: close.current!, controls: controls.current, proxy: proxy.current }
    const instance = createViewer(elements, {
      source,
      natural,
      crop,
      dim,
      rounded,
      settling: styles.settling,
      onFlight: () => {
        const canvas = proxy.current
        const context = canvas?.getContext('2d')
        if (!canvas || !context || !video) return
        const frame = video.readyState >= HTMLMediaElement.HAVE_CURRENT_DATA ? video : cover
        if (!frame) return
        canvas.width = natural.width
        canvas.height = natural.height
        context.drawImage(frame, 0, 0, canvas.width, canvas.height)
      },
      onReveal: (done) => {
        if (video && 'requestVideoFrameCallback' in video) video.requestVideoFrameCallback(() => done())
        else window.setTimeout(done, readToken('--duration-viewer'))
      },
      onOpened: () => {
        if (!active || !video) return
        setSurface(elements.layer)
        autoplay = window.setTimeout(() => video.play().catch(() => {}), readToken('--delay-viewer-autoplay'))
      },
      onClosing: () => {
        if (!video) return
        clearTimeout(autoplay)
        video.pause()
        capture.current?.(video)
      },
      onClosed: () => closed.current(),
    })
    viewer.current = instance
    const focusTarget = keyboard ? elements.close : elements.layer
    focusTarget.focus({ preventScroll: true })

    return () => {
      active = false
      clearTimeout(autoplay)
      instance.destroy()
      scroll?.start()
    }
  }, [source, natural, crop, video, cover, keyboard, dim, rounded])

  const size = readToken('--size-viewer-close')
  return createPortal(
    <div ref={layer} className={styles.layer} role="dialog" aria-modal="true" aria-label={alt} tabIndex={-1}>
      <div ref={overlay} className={styles.overlay} />
      <div ref={stage} className={styles.stage}>
        {!video && <img ref={image} className={mediaClass} src={src} alt={alt} draggable={false} />}
        {video && <canvas ref={proxy} className={cx(mediaClass, styles.proxy)} aria-hidden="true" />}
      </div>
      {video && (
        <div ref={controls} className={styles.controls}>
          {surface && <VideoControls video={video} surface={surface} />}
        </div>
      )}
      <button ref={close} className={styles.close} type="button" aria-label={dictionary.study.close} onClick={() => viewer.current?.close()}>
        <Icon name="close" frame={{ width: size, height: size }} />
      </button>
    </div>,
    document.body,
  )
}
