import { cssVars } from '../../../lib/cssVars'
import styles from './Scrollbar.module.css'
import { useScrollbar } from './useScrollbar'

export function Scrollbar() {
  const { hit, thumb, handlers } = useScrollbar()
  if (thumb === undefined) return null
  return (
    <div className={styles.scrollbar} aria-hidden="true">
      <div ref={hit} className={styles.hit} style={cssVars({ '--thumb-height': `${thumb}px` })} {...handlers}>
        <div className={styles.thumb} />
      </div>
    </div>
  )
}
