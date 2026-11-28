import { Text } from '../../atoms/Text/Text'
import styles from './Metric.module.css'

type MetricProps = { value: string; caption: string }

export function Metric({ value, caption }: MetricProps) {
  return (
    <div className={styles.metric}>
      <Text variant="h1" tone="accent" as="p">
        {value}
      </Text>
      <Text variant="text-r" tone="secondary" as="p">
        {caption}
      </Text>
    </div>
  )
}
