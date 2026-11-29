import { ZoomMedia } from '../ZoomMedia/ZoomMedia'
import styles from './CaseVideo.module.css'

type CaseVideoProps = { src: string; poster: string; start?: number; label: string }

export function CaseVideo({ src, poster, start, label }: CaseVideoProps) {
  return <ZoomMedia kind="video" src={src} poster={poster} start={start} alt={label} className={styles.frame} dim />
}
