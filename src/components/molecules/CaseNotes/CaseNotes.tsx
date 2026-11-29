import type { CaseNote } from '../../../i18n/types'
import { cx } from '../../../lib/cx'
import { Text } from '../../atoms/Text/Text'
import styles from './CaseNotes.module.css'

type CaseNotesProps = { notes: CaseNote[]; variant?: 'list' | 'compact' }

export function CaseNotes({ notes, variant }: CaseNotesProps) {
  return (
    <ul className={cx(styles.notes, variant && styles[variant])}>
      {notes.map((note) => {
        const { text, tag } = typeof note === 'string' ? { text: note, tag: null } : note
        return (
          <li key={text} className={cx(styles.note, tag && styles.tagged)}>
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
          </li>
        )
      })}
    </ul>
  )
}
