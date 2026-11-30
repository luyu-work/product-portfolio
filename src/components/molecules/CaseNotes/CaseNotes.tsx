import type { CaseNote } from '../../../i18n/types'
import { useI18n } from '../../../i18n/useI18n'
import { cx } from '../../../lib/cx'
import { Text } from '../../atoms/Text/Text'
import styles from './CaseNotes.module.css'

type CaseNotesProps = { notes: CaseNote[]; variant?: 'list' | 'compact' }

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

export function CaseNotes({ notes, variant }: CaseNotesProps) {
  const { dictionary } = useI18n()
  return (
    <ul className={cx(styles.notes, variant && styles[variant])}>
      {notes.map((note) => {
        const { text, tag, metric, goal, value } = typeof note === 'string' ? { text: note } : note
        if (value) {
          return (
            <li key={text} className={cx(styles.note, styles.stat)}>
              <Text variant="h1" tone="body">
                {value}
              </Text>
              <Text variant="caption-r" tone="secondary">
                {text}
              </Text>
            </li>
          )
        }
        return (
          <li key={text} className={cx(styles.note, (tag || metric) && styles.tagged, metric && styles.measured)}>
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
                  <Meta label={dictionary.study.metric} value={metric} />
                  {goal && <Meta label={dictionary.study.goal} value={goal} goal />}
                </span>
              </>
            )}
          </li>
        )
      })}
    </ul>
  )
}
