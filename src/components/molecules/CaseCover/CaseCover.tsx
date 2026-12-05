import { useRef } from 'react'
import { ZoomMedia } from '../ZoomMedia/ZoomMedia'
import { useDecoded } from '../../../hooks/useDecoded'
import { useFadeSrc } from '../../../hooks/useFadeSrc'
import { cx } from '../../../lib/cx'
import styles from './CaseCover.module.css'

type CaseCoverProps = { background: string; screen?: string; alt: string; fit?: boolean; blend?: boolean }

export function CaseCover({ background, screen, alt, fit, blend }: CaseCoverProps) {
  const frame = useRef<HTMLDivElement>(null)
  const decoded = useDecoded(frame)

  return (
    <div ref={frame} className={cx(styles.cover, fit && styles.fit)} data-pending={!decoded || undefined}>
      <img className={styles.background} {...useFadeSrc(background)} alt="" decoding="async" />
      {screen && <ZoomMedia src={screen} alt={alt} className={styles.screen} blend={blend} dim rounded={false} />}
    </div>
  )
}
