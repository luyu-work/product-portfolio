import { cx } from '../../../lib/cx'
import { ZoomMedia } from '../ZoomMedia/ZoomMedia'
import styles from './CaseImage.module.css'

type CaseImageProps = { src: string; alt: string; variant?: 'chart' | 'screens' | 'filled' | 'solid' }

export function CaseImage({ src, alt, variant }: CaseImageProps) {
  const chart = variant === 'chart'
  return <ZoomMedia src={src} alt={alt} className={cx(styles.frame, variant && styles[variant])} backdrop={chart} dim={!chart && variant !== 'solid'} lazy />
}
