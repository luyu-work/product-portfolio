import { Icon } from '../../atoms/Icon/Icon'
import { Text } from '../../atoms/Text/Text'
import styles from './CaseText.module.css'

type CaseTextProps = { text: string[]; link?: { label: string; href: string }; note?: string }

export function CaseText({ text, link, note }: CaseTextProps) {
  return (
    <>
      {text.map((paragraph) => (
        <Text key={paragraph} variant="large-text-r" tone="secondary" as="p">
          {paragraph}
        </Text>
      ))}
      {link && (
        <a className={styles.link} href={link.href} target="_blank" rel="noreferrer">
          <Text variant="large-text-r" tone="inherit">
            {link.label}
          </Text>
          <span className={styles.icon}>
            <Icon name="externalLink" />
          </span>
        </a>
      )}
      {note && (
        <p className={styles.note}>
          <Text variant="text-r" tone="secondary">
            {note}
          </Text>
        </p>
      )}
    </>
  )
}
