import { cx } from '../../../lib/cx'
import { ZoomMedia } from '../ZoomMedia/ZoomMedia'
import styles from './CaseVideo.module.css'

type CaseVideoProps = { src: string; poster: string; start?: number; label: string; variant?: 'phone' | 'flush' }

export function CaseVideo({ src, poster, start, label, variant }: CaseVideoProps) {
  const media = <ZoomMedia kind="video" src={src} poster={poster} start={start} alt={label} className={cx(styles.frame, variant && styles[variant])} cutout={Boolean(variant)} dim />
  return variant ? <div className={styles.stage}>{media}</div> : media
}
