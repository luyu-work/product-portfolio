import type { ImgHTMLAttributes, Ref } from 'react'
import { cx } from '../../../lib/cx'
import { Icon } from '../../atoms/Icon/Icon'
import styles from './ZoomMedia.module.css'

type VideoStillProps = {
  stillRef: Ref<HTMLSpanElement>
  imageRef: Ref<HTMLImageElement>
  frameRef: Ref<HTMLCanvasElement>
  poster: ImgHTMLAttributes<HTMLImageElement>
  filled: boolean
  playing: boolean
  dim?: boolean
}

export function VideoStill({ stillRef, imageRef, frameRef, poster, filled, playing, dim }: VideoStillProps) {
  return (
    <>
      <span ref={stillRef} className={cx(styles.still, dim && styles.dim)}>
        <img ref={imageRef} className={styles.media} {...poster} alt="" draggable={false} loading="lazy" decoding="async" />
        <canvas ref={frameRef} className={cx(styles.frame, !filled && styles.empty)} aria-hidden="true" />
      </span>
      <span className={cx(styles.play, playing && styles.away)}>
        <Icon name="play" frame="--size-viewer-close" />
      </span>
    </>
  )
}
