import { cx } from '../../../lib/cx'
import { ZoomImage } from '../ZoomImage/ZoomImage'
import styles from './CaseImage.module.css'

type CaseImageProps = { src: string; alt: string; variant?: 'chart' }

export function CaseImage({ src, alt, variant }: CaseImageProps) {
  return (
    <ZoomImage
      src={src}
      alt={alt}
      className={cx(styles.frame, variant && styles[variant])}
      backdrop={variant === 'chart'}
      dim={variant !== 'chart'}
      lazy
    />
  )
}
