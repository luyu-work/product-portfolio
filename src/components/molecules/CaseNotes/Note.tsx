import type { CaseNote } from '../../../i18n/types'
import { useI18n } from '../../../i18n/useI18n'
import { cx } from '../../../lib/cx'
import { Text } from '../../atoms/Text/Text'
import styles from './CaseNotes.module.css'

type NoteContent = Exclude<CaseNote, string>

function Meta({ label, value, goal }: { label: string; value: string; goal?: boolean }) {
  return (
    <span className={cx(styles.metric, goal && styles.goal)}>
      <Text variant="caption-r" tone="secondary">
        {label}
      </Text>
      <Text variant={goal ? 'text-m' : 'text-r'} tone="body">
        {value}
      </Text>
    </span>
  )
}

function Stat({ value, text }: { value: string; text: string }) {
  return (
    <li className={cx(styles.note, styles.stat)}>
      <Text variant="h1" tone="body">
        {value}
      </Text>
      <Text variant="caption-r" tone="secondary">
        {text}
      </Text>
    </li>
  )
}

export function Note({ text, tag, metric, goal, value }: NoteContent) {
  const { study } = useI18n().dictionary
  if (value) return <Stat value={value} text={text} />
  return (
    <li className={cx(styles.note, (tag || metric) && styles.tagged, metric && styles.measured)}>
      {tag && (
        <span className={styles.tag}>
          <Text variant="caption-r" tone="body">
            {tag}
          </Text>
        </span>
      )}
      <Text variant="large-text-r" tone="secondary">
        {text}
      </Text>
      {metric && (
        <>
          <span className={styles.divider} />
          <span className={styles.meta}>
            <Meta label={study.metric} value={metric} />
            {goal && <Meta label={study.goal} value={goal} goal />}
          </span>
        </>
      )}
    </li>
  )
}
