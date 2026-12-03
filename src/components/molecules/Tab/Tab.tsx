import { Text } from '../../atoms/Text/Text'
import styles from './Tab.module.css'

type TabProps = { active?: boolean; onClick?: () => void; children: string }

export function Tab({ active, onClick, children }: TabProps) {
  return (
    <button className={styles.tab} type="button" role="tab" aria-selected={Boolean(active)} onClick={onClick}>
      <span className={styles.text}>
        <Text variant="text-m">{children}</Text>
      </span>
    </button>
  )
}
