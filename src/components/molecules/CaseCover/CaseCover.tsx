import { ZoomMedia } from '../ZoomMedia/ZoomMedia'
import { useFadeSrc } from '../../../hooks/useFadeSrc'
import { cx } from '../../../lib/cx'
import styles from './CaseCover.module.css'

type CaseCoverProps = { background: string; screen?: string; alt: string; fit?: boolean }

export function CaseCover({ background, screen, alt, fit }: CaseCoverProps) {
  return (
    <div className={cx(styles.cover, fit && styles.fit)}>
      <img className={styles.background} {...useFadeSrc(background)} alt="" decoding="async" />
      {screen && <ZoomMedia src={screen} alt={alt} className={styles.screen} dim rounded={false} />}
    </div>
  )
}
