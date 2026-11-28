import { readToken } from '../../../lib/tokens'
import { Icon, type IconName } from '../../atoms/Icon/Icon'
import { Text } from '../../atoms/Text/Text'
import styles from './Button.module.css'

type ButtonProps = {
  href: string
  icon?: IconName
  tone?: 'secondary' | 'accent'
  download?: string
  children: string
}

export function Button({ href, icon, tone = 'secondary', download, children }: ButtonProps) {
  const external = download ? {} : { target: '_blank', rel: 'noreferrer' }
  return (
    <a className={`${styles.button} ${styles[tone]}`} href={href} download={download} {...external}>
      {icon && (
        <span className={styles.icon}>
          <Icon name={icon} frame={{ width: readToken('--size-icon'), height: readToken('--size-control') }} />
        </span>
      )}
      <Text variant="text-m" tone="inherit">
        {children}
      </Text>
    </a>
  )
}
