import { readToken } from '../../../lib/tokens'
import { cx } from '../../../lib/cx'
import { Icon, type IconName } from '../../atoms/Icon/Icon'
import { Text } from '../../atoms/Text/Text'
import styles from './Button.module.css'

type ButtonProps = {
  href?: string
  onClick?: () => void
  icon?: IconName
  iconEnd?: IconName
  tone?: 'secondary' | 'accent' | 'ghost'
  download?: string
  children: string
}

function ButtonIcon({ name }: { name: IconName }) {
  return (
    <span className={styles.icon}>
      <Icon name={name} frame={{ width: readToken('--size-icon'), height: readToken('--size-control') }} />
    </span>
  )
}

export function Button({ href, onClick, icon, iconEnd, tone = 'secondary', download, children }: ButtonProps) {
  const className = cx(styles.button, styles[tone], iconEnd && styles.end)
  const content = (
    <>
      {icon && <ButtonIcon name={icon} />}
      <Text variant="text-m" tone="inherit">
        {children}
      </Text>
      {iconEnd && <ButtonIcon name={iconEnd} />}
    </>
  )
  if (!href)
    return (
      <button className={className} type="button" onClick={onClick}>
        {content}
      </button>
    )
  const external = download ? {} : { target: '_blank', rel: 'noreferrer' }
  return (
    <a className={className} href={href} download={download} {...external}>
      {content}
    </a>
  )
}
