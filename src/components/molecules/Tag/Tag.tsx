import { Text } from '../../atoms/Text/Text'
import styles from './Tag.module.css'

export function Tag({ children }: { children: string }) {
  return (
    <span className={styles.tag}>
      <Text variant="text-r" tone="inherit" center>
        {children}
      </Text>
    </span>
  )
}
