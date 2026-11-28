import { useLayoutEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import { getSmoothScroll } from '../../../hooks/useSmoothScroll'
import { cx } from '../../../lib/cx'
import { readToken } from '../../../lib/tokens'
import { Icon } from '../../atoms/Icon/Icon'
import { createViewer, type Viewer } from './viewer'
import styles from './ImageViewer.module.css'

type ImageViewerProps = {
  source: HTMLImageElement
  keyboard: boolean
  backdrop?: boolean
  dim?: boolean
  src: string
  alt: string
  closeLabel: string
  onClosed: () => void
}

export function ImageViewer({ source, keyboard, backdrop, dim = false, src, alt, closeLabel, onClosed }: ImageViewerProps) {
  const layer = useRef<HTMLDivElement>(null)
  const overlay = useRef<HTMLDivElement>(null)
  const stage = useRef<HTMLDivElement>(null)
  const image = useRef<HTMLImageElement>(null)
  const close = useRef<HTMLButtonElement>(null)
  const viewer = useRef<Viewer | null>(null)
  const closed = useRef(onClosed)

  useLayoutEffect(() => {
    closed.current = onClosed
  })

  useLayoutEffect(() => {
    const elements = { layer: layer.current!, overlay: overlay.current!, stage: stage.current!, image: image.current!, close: close.current! }
    const instance = createViewer(elements, { source, dim, settling: styles.settling, onClosed: () => closed.current() })
    viewer.current = instance
    const focusTarget = keyboard ? elements.close : elements.layer
    focusTarget.focus({ preventScroll: true })
    const scroll = getSmoothScroll()
    scroll?.stop()
    return () => {
      instance.destroy()
      scroll?.start()
    }
  }, [source, keyboard, dim])

  const size = readToken('--size-viewer-close')

  return createPortal(
    <div ref={layer} className={styles.layer} role="dialog" aria-modal="true" aria-label={alt} tabIndex={-1}>
      <div ref={overlay} className={styles.overlay} />
      <div ref={stage} className={styles.stage}>
        <img ref={image} className={cx(styles.image, backdrop && styles.backdrop)} src={src} alt={alt} draggable={false} />
      </div>
      <button ref={close} className={styles.close} type="button" aria-label={closeLabel} onClick={() => viewer.current?.close()}>
        <Icon name="close" frame={{ width: size, height: size }} />
      </button>
    </div>,
    document.body,
  )
}
