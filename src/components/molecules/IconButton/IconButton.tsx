import { readToken } from '../../../lib/tokens'
import { Icon, type IconName } from '../../atoms/Icon/Icon'
import styles from './IconButton.module.css'

type IconButtonProps = {
  icon: IconName
  tone?: 'primary' | 'secondary'
  label: string
  onClick?: () => void
  expanded?: boolean
}

export function IconButton({ icon, tone = 'secondary', label, onClick, expanded }: IconButtonProps) {
  return (
    <button className={`${styles.button} ${styles[tone]}`} type="button" aria-label={label} aria-haspopup={expanded === undefined ? undefined : 'menu'} aria-expanded={expanded} onClick={onClick}>
      <span className={styles.icon}>
        <Icon name={icon} frame={{ width: readToken('--size-control'), height: readToken('--size-control') }} />
      </span>
    </button>
  )
}
