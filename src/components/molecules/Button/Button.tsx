import { readToken } from '../../../lib/tokens'
import { Icon, type IconName } from '../../atoms/Icon/Icon'
import { Text } from '../../atoms/Text/Text'
import styles from './Button.module.css'

type ButtonProps = { icon: IconName; href: string; children: string }

export function Button({ icon, href, children }: ButtonProps) {
  return (
    <a className={styles.button} href={href} target="_blank" rel="noreferrer">
      <span className={styles.icon}>
        <Icon name={icon} frame={{ width: readToken('--size-icon'), height: readToken('--size-control') }} />
      </span>
      <Text variant="m" tone="inherit">
        {children}
      </Text>
    </a>
  )
}
