import { ZoomMedia } from '../ZoomMedia/ZoomMedia'
import styles from './CaseVideo.module.css'

type CaseVideoProps = { src: string; poster: string; label: string }

export function CaseVideo({ src, poster, label }: CaseVideoProps) {
  return <ZoomMedia kind="video" src={src} poster={poster} alt={label} className={styles.frame} dim />
}
