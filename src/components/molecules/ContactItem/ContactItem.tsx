import type { CSSProperties } from 'react'
import { Icon, type IconName } from '../../atoms/Icon/Icon'
import { Text } from '../../atoms/Text/Text'
import styles from './ContactItem.module.css'

type ContactItemProps = { icon: IconName; title: string; value: string; href: string; index?: number }

export function ContactItem({ icon, title, value, href, index = 0 }: ContactItemProps) {
  return (
    <a className={styles.item} style={{ '--index': index } as CSSProperties} href={href} target="_blank" rel="noreferrer">
      <span className={styles.icon}>
        <Icon name={icon} />
      </span>
      <span className={styles.content}>
        <Text variant="title-m" tone="body">{title}</Text>
        <Text variant="text-r" tone="secondary">
          {value}
        </Text>
      </span>
    </a>
  )
}
