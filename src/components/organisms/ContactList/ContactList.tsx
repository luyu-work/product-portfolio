import type { contactList } from '../../../content/profile'
import { ContactItem } from '../../molecules/ContactItem/ContactItem'
import styles from './ContactList.module.css'

export function ContactList({ contacts }: { contacts: ReturnType<typeof contactList> }) {
  return (
    <div className={styles.list}>
      {contacts.map((contact, index) => (
        <ContactItem key={contact.href} index={index} {...contact} />
      ))}
    </div>
  )
}
