import { useId, useLayoutEffect, useRef, useState, type CSSProperties } from 'react'
import { Tab } from '../../molecules/Tab/Tab'
import styles from './TabList.module.css'

type TabListProps<Id extends string> = { tabs: { id: Id; label: string }[]; active: Id; onChange: (tab: Id) => void }

type Thumb = { x: number; width: number }

export function TabList<Id extends string>({ tabs, active, onChange }: TabListProps<Id>) {
  const listRef = useRef<HTMLDivElement>(null)
  const [thumb, setThumb] = useState<Thumb | null>(null)
  const clipId = `tab-clip-${useId().replace(/:/g, '')}`

  useLayoutEffect(() => {
    const list = listRef.current
    if (!list) return
    const measure = () => {
      const current = list.querySelector<HTMLElement>('[aria-selected="true"]')
      if (!current) return
      const box = current.getBoundingClientRect()
      setThumb({ x: box.left - list.getBoundingClientRect().left, width: box.width })
    }
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(list)
    return () => observer.disconnect()
  }, [active])

  const thumbStyle = thumb ? ({ x: `${thumb.x}px`, width: `${thumb.width}px` } as CSSProperties) : undefined

  return (
    <div className={styles.list} role="tablist" ref={listRef}>
      <svg className={styles.layer} aria-hidden="true">
        <rect className={styles.background} />
        <rect className={styles.border} />
        <defs>
          <clipPath id={clipId}>
            <rect className={styles.clip} />
          </clipPath>
        </defs>
        <g clipPath={`url(#${clipId})`}>{thumb && <rect className={styles.thumb} style={thumbStyle} />}</g>
      </svg>
      {tabs.map(({ id, label }) => (
        <Tab key={id} active={id === active} onClick={() => onChange(id)}>
          {label}
        </Tab>
      ))}
    </div>
  )
}
