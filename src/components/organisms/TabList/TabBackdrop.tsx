import { useId, type CSSProperties } from 'react'
import styles from './TabList.module.css'
import type { Thumb } from './useThumb'

export function TabBackdrop({ thumb }: { thumb: Thumb | null }) {
  const clipId = `tab-clip-${useId().replace(/:/g, '')}`
  return (
    <svg className={styles.layer} aria-hidden="true">
      <rect className={styles.background} />
      <rect className={styles.border} />
      <defs>
        <clipPath id={clipId}>
          <rect className={styles.clip} />
        </clipPath>
      </defs>
      <g clipPath={`url(#${clipId})`}>{thumb && <rect className={styles.thumb} style={{ x: `${thumb.x}px`, width: `${thumb.width}px` } as CSSProperties} />}</g>
    </svg>
  )
}
