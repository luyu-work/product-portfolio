import { ContactItem } from '../../molecules/ContactItem/ContactItem'
import type { IconName } from '../../atoms/Icon/Icon'
import styles from './ContactList.module.css'

export type Contact = { icon: IconName; title: string; value: string; href: string }

type ContactListProps = { contacts: Contact[] }

export function ContactList({ contacts }: ContactListProps) {
  return (
    <div className={styles.list}>
      {contacts.map((contact, index) => (
        <ContactItem key={contact.href} index={index} {...contact} />
      ))}
    </div>
  )
}
