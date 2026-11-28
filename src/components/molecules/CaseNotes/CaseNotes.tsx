import { Text } from '../../atoms/Text/Text'
import styles from './CaseNotes.module.css'

type CaseNotesProps = { notes: string[] }

export function CaseNotes({ notes }: CaseNotesProps) {
  return (
    <ul className={styles.notes}>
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
