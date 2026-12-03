import type { ImgHTMLAttributes, Ref } from 'react'
import { cx } from '../../../lib/cx'
import { maskVars } from '../../../lib/mask'
import cutout from '../../../styles/cutout.module.css'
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
  mask?: string
}

export function VideoStill({ stillRef, imageRef, frameRef, poster, filled, playing, dim, mask }: VideoStillProps) {
  return (
    <>
      <span ref={stillRef} className={cx(styles.still, dim && styles.dim)}>
        <img ref={imageRef} className={styles.media} {...poster} alt="" draggable={false} loading="lazy" decoding="async" />
        <canvas ref={frameRef} className={cx(styles.frame, !filled && styles.empty, mask && cutout.cutout)} style={maskVars(mask)} aria-hidden="true" />
      </span>
      <span className={cx(styles.play, playing && styles.away)}>
        <Icon name="play" frame="--size-viewer-close" />
      </span>
    </>
  )
}
