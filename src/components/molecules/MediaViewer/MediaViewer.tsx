import { useLayoutEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { useI18n } from '../../../i18n/useI18n'
import { cx } from '../../../lib/cx'
import { maskVars } from '../../../lib/mask'
import { getSmoothScroll } from '../../../lib/scroll'
import cutout from '../../../styles/cutout.module.css'
import { Icon } from '../../atoms/Icon/Icon'
import { VideoControls } from '../VideoControls/VideoControls'
import type { Crop, Size } from './geometry'
import styles from './MediaViewer.module.css'
import { useAttachedVideo } from './useAttachedVideo'
import { useNativePlayer } from './useNativePlayer'
import { createVideoSession } from './videoSession'
import { createViewer, type Viewer } from './viewer'

type MediaViewerProps = {
  source: HTMLElement
  natural: Size
  crop?: Crop
  video?: HTMLVideoElement
  cover?: HTMLImageElement
  keyboard: boolean
  backdrop?: boolean
  dim?: boolean
  rounded?: boolean
  src: string
  alt: string
  mask?: string
  onCapture?: (video: HTMLVideoElement) => void
  onClosed: () => void
}

export function MediaViewer({ source, natural, crop, video, cover, keyboard, backdrop, dim = false, rounded = true, src, alt, mask, onCapture, onClosed }: MediaViewerProps) {
  const { study } = useI18n().dictionary
  const layer = useRef<HTMLDivElement>(null)
  const overlay = useRef<HTMLDivElement>(null)
  const stage = useRef<HTMLDivElement>(null)
  const image = useRef<HTMLImageElement>(null)
  const close = useRef<HTMLButtonElement>(null)
  const expand = useRef<HTMLButtonElement>(null)
  const controls = useRef<HTMLDivElement>(null)
  const proxy = useRef<HTMLCanvasElement>(null)
  const viewer = useRef<Viewer | null>(null)
  const callbacks = useRef({ onCapture, onClosed })
  const [surface, setSurface] = useState<HTMLElement | null>(null)
  const mediaClass = cx(styles.image, backdrop && styles.backdrop, mask && cutout.cutout)

  useLayoutEffect(() => {
    callbacks.current = { onCapture, onClosed }
  })

  useAttachedVideo(stage, video, mediaClass, alt)
  const openNative = useNativePlayer(video)

  useLayoutEffect(() => {
    const scroll = getSmoothScroll()
    scroll?.stop()
    const elements = { layer: layer.current!, overlay: overlay.current!, stage: stage.current!, image: video ?? image.current!, close: close.current!, expand: expand.current, controls: controls.current, proxy: proxy.current }
    const session =
      video && createVideoSession({ video, natural, cover, proxy: proxy.current, onReady: () => setSurface(elements.layer), onLeave: () => callbacks.current.onCapture?.(video) })
    const instance = createViewer(elements, { source, natural, crop, dim, rounded, settling: styles.settling, ...session?.hooks, onClosed: () => callbacks.current.onClosed() })
    viewer.current = instance
    const focusTarget = keyboard ? elements.close : elements.layer
    focusTarget.focus({ preventScroll: true })

    return () => {
      session?.dispose()
      instance.destroy()
      scroll?.start()
    }
  }, [source, natural, crop, video, cover, keyboard, dim, rounded])

  return createPortal(
    <div ref={layer} className={styles.layer} role="dialog" aria-modal="true" aria-label={alt} tabIndex={-1}>
      <div ref={overlay} className={styles.overlay} />
      <div ref={stage} className={styles.stage} style={maskVars(mask)}>
        {video ? <canvas ref={proxy} className={cx(mediaClass, styles.proxy)} aria-hidden="true" /> : <img ref={image} className={mediaClass} src={src} alt={alt} draggable={false} />}
      </div>
      {video && (
        <div ref={controls} className={styles.controls}>
          {surface && <VideoControls video={video} surface={surface} />}
        </div>
      )}
      {video && (
        <button ref={expand} className={styles.expand} type="button" aria-label={study.expand} onClick={openNative}>
          <Icon name="expand" frame="--size-viewer-action-frame" />
        </button>
      )}
      <button ref={close} className={styles.close} type="button" aria-label={study.close} onClick={() => viewer.current?.close()}>
        <Icon name="close" frame="--size-viewer-action-frame" />
      </button>
    </div>,
    document.body,
  )
}
