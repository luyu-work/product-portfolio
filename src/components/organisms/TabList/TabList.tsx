import { useRef } from 'react'
import { Tab } from '../../molecules/Tab/Tab'
import { TabBackdrop } from './TabBackdrop'
import styles from './TabList.module.css'
import { useThumb } from './useThumb'

type TabListProps<Id extends string> = { tabs: { id: Id; label: string }[]; active: Id; onChange: (tab: Id) => void }

export function TabList<Id extends string>({ tabs, active, onChange }: TabListProps<Id>) {
  const listRef = useRef<HTMLDivElement>(null)
  const thumb = useThumb(listRef, active)
  return (
    <div className={styles.list} role="tablist" ref={listRef}>
      <TabBackdrop thumb={thumb} />
      {tabs.map(({ id, label }) => (
        <Tab key={id} active={id === active} onClick={() => onChange(id)}>
          {label}
        </Tab>
      ))}
    </div>
  )
}
