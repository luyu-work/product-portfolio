import type { CaseNote } from '../../../i18n/types'
import { useI18n } from '../../../i18n/useI18n'
import { cx } from '../../../lib/cx'
import { Text } from '../../atoms/Text/Text'
import styles from './CaseNotes.module.css'

type CaseNotesProps = { notes: CaseNote[]; variant?: 'list' | 'compact' }

export function CaseNotes({ notes, variant }: CaseNotesProps) {
  const { dictionary } = useI18n()
  return (
    <ul className={cx(styles.notes, variant && styles[variant])}>
      {notes.map((note) => {
        const { text, tag, metric } = typeof note === 'string' ? { text: note } : note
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
                <span className={styles.metric}>
                  <Text variant="caption-r" tone="secondary">
                    {dictionary.study.metric}
                  </Text>
                  <Text variant="text-r" tone="body">
                    {metric}
                  </Text>
                </span>
              </>
            )}
          </li>
        )
      })}
    </ul>
  )
}
