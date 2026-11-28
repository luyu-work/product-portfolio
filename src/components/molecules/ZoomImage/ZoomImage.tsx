import { useCallback, useRef, useState, type MouseEvent } from 'react'
import { useI18n } from '../../../i18n/useI18n'
import { cx } from '../../../lib/cx'
import { ImageViewer } from '../ImageViewer/ImageViewer'
import styles from './ZoomImage.module.css'

type ZoomImageProps = {
  src: string
  alt: string
  className?: string
  backdrop?: boolean
  dim?: boolean
  lazy?: boolean
}
type Opened = { source: HTMLImageElement; keyboard: boolean }

export function ZoomImage({ src, alt, className, backdrop, dim, lazy }: ZoomImageProps) {
  const { dictionary } = useI18n()
  const trigger = useRef<HTMLButtonElement>(null)
  const image = useRef<HTMLImageElement>(null)
  const [opened, setOpened] = useState<Opened | null>(null)
  const keyboard = opened?.keyboard ?? false

  const open = (event: MouseEvent) => {
    if (image.current?.naturalWidth) setOpened({ source: image.current, keyboard: event.detail === 0 })
  }
  const closed = useCallback(() => {
    setOpened(null)
    if (keyboard) trigger.current?.focus({ preventScroll: true })
  }, [keyboard])

  return (
    <>
      <button ref={trigger} className={cx(styles.trigger, className)} type="button" aria-label={dictionary.study.zoom} onClick={open}>
        <img ref={image} className={styles.image} src={src} alt={alt} loading={lazy ? 'lazy' : undefined} decoding="async" />
      </button>
      {opened && (
        <ImageViewer
          source={opened.source}
          keyboard={opened.keyboard}
          backdrop={backdrop}
          dim={dim}
          src={src}
          alt={alt}
          closeLabel={dictionary.study.close}
          onClosed={closed}
        />
      )}
    </>
  )
}
