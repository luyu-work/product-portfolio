import { formatClock } from '../../../lib/time'
import { Text } from '../../atoms/Text/Text'
import styles from './VideoControls.module.css'

export function TimeLabel({ seconds }: { seconds: number }) {
  return (
    <span className={styles.time}>
      <Text variant="caption-m" tone="inherit">
        {formatClock(seconds)}
      </Text>
    </span>
  )
}
