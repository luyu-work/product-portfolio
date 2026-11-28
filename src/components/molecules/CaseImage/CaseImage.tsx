import { cx } from '../../../lib/cx'
import styles from './CaseImage.module.css'

type CaseImageProps = { src: string; alt: string; variant?: 'chart' }

export function CaseImage({ src, alt, variant }: CaseImageProps) {
  return <img className={cx(styles.image, variant && styles[variant])} src={src} alt={alt} loading="lazy" decoding="async" />
}
