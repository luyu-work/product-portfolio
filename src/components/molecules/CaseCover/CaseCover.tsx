import { ZoomImage } from '../ZoomImage/ZoomImage'
import styles from './CaseCover.module.css'

type CaseCoverProps = { background: string; screen?: string; alt: string }

export function CaseCover({ background, screen, alt }: CaseCoverProps) {
  return (
    <div className={styles.cover}>
      <img className={styles.background} src={background} alt="" decoding="async" />
      {screen && <ZoomImage src={screen} alt={alt} className={styles.screen} dim />}
    </div>
  )
}
