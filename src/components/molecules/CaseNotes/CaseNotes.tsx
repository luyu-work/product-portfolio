import { cx } from '../../../lib/cx'
import { Text } from '../../atoms/Text/Text'
import styles from './CaseNotes.module.css'

type CaseNotesProps = { notes: string[]; variant?: 'list' }

export function CaseNotes({ notes, variant }: CaseNotesProps) {
  return (
    <ul className={cx(styles.notes, variant && styles[variant])}>
      {notes.map((note) => (
        <li key={note} className={styles.note}>
          <Text variant="large-text-r" tone="secondary">
            {note}
          </Text>
        </li>
      ))}
    </ul>
  )
}
