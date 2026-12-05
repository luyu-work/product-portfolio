import { useState, type Ref } from 'react'
import { useSwap } from '../../../hooks/useSwap'
import { imageSize } from '../../../lib/caseMedia'
import { cx } from '../../../lib/cx'
import { decodeSource } from '../../../lib/images'
import styles from './BlendImage.module.css'

type BlendImageProps = { ref?: Ref<HTMLImageElement>; src: string; alt: string; className?: string }

export function BlendImage({ ref, src, alt, className }: BlendImageProps) {
  const [shown] = useSwap(src, decodeSource)
  const [settled, setSettled] = useState(shown)
  const layers = settled === shown ? [shown] : [settled, shown]

  return (
    <span className={styles.stack}>
      {layers.map((layer) => {
        const current = layer === shown
        return (
          <img
            key={layer}
            ref={current ? ref : undefined}
            className={cx(className, !current && styles.leaving, current && layer !== settled && styles.entering)}
            src={layer}
            {...imageSize(layer)}
            alt={current ? alt : ''}
            decoding="async"
            onAnimationEnd={current ? () => setSettled(layer) : undefined}
          />
        )
      })}
    </span>
  )
}
