import { useSwap } from '../../../hooks/useSwap'
import { sleep } from '../../../lib/async'
import { cx } from '../../../lib/cx'
import { readToken } from '../../../lib/tokens'
import { TabList } from '../TabList/TabList'
import styles from './ProjectsSection.module.css'
import type { TabId } from './useTabGlide'

type SectionTabsProps = { tabs: Record<TabId, string>; active: TabId; onChange: (tab: TabId) => void }

export function SectionTabs({ tabs, active, onChange }: SectionTabsProps) {
  const [shown, swapping] = useSwap(tabs, () => sleep(readToken('--duration-hover')))
  const list = (Object.keys(shown) as TabId[]).map((id) => ({ id, label: shown[id] }))
  return (
    <div className={styles.tabs}>
      <div className={cx(styles.tabSwap, swapping && styles.tabSwapOut)}>
        <TabList tabs={list} active={active} onChange={onChange} />
      </div>
    </div>
  )
}
