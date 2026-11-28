import { Icon, type IconName } from '../../atoms/Icon/Icon'
import { Text } from '../../atoms/Text/Text'
import styles from './ContactItem.module.css'

type ContactItemProps = { icon: IconName; title: string; value: string; href: string }

export function ContactItem({ icon, title, value, href }: ContactItemProps) {
  return (
    <a className={styles.item} href={href} target="_blank" rel="noreferrer">
      <span className={styles.icon}>
        <Icon name={icon} />
      </span>
      <span className={styles.content}>
        <Text variant="title-m">{title}</Text>
        <Text variant="text-r" tone="secondary">
          {value}
        </Text>
      </span>
      <span className={`${styles.icon} ${styles.arrow}`}>
        <Icon name="arrowUpRight" />
      </span>
    </a>
  )
}
