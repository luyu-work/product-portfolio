import grid from '../../../assets/icons/logo-grid.svg'
import frame from '../../../assets/icons/logo-frame.svg'
import cube from '../../../assets/icons/logo-cube.svg'
import styles from './Logo.module.css'

export function Logo() {
  return (
    <div className={styles.logo}>
      <img className={styles.glow} src={grid} alt="" aria-hidden="true" />
      <div className={styles.mark}>
        <img className={styles.frame} src={frame} alt="icegrid" />
        <span className={styles.slot} data-logo-slot>
          <img className={styles.cube} src={cube} alt="" aria-hidden="true" />
        </span>
      </div>
    </div>
  )
}
