import type { CaseNote } from '../../../i18n/types'
import { cx } from '../../../lib/cx'
import styles from './CaseNotes.module.css'
import { Note } from './Note'

type CaseNotesProps = { notes: CaseNote[]; variant?: 'list' | 'compact' }

export function CaseNotes({ notes, variant }: CaseNotesProps) {
  return (
    <ul className={cx(styles.notes, variant && styles[variant])}>
      {notes.map((note) => {
        const content = typeof note === 'string' ? { text: note } : note
        return <Note key={content.text} {...content} />
      })}
    </ul>
  )
}
