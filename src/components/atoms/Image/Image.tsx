import { useFadeSrc } from '../../../hooks/useFadeSrc'
import styles from './Image.module.css'

type ImageProps = { src: string; alt: string }

export function Image({ src, alt }: ImageProps) {
  return <img className={styles.image} {...useFadeSrc(src)} alt={alt} decoding="async" />
}
