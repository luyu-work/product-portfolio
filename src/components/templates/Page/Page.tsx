import type { ReactNode } from 'react'
import { useResumed } from '../../../hooks/useResumed'
import { useSmoothScroll } from '../../../hooks/useSmoothScroll'
import { Scrollbar } from '../../molecules/Scrollbar/Scrollbar'
import styles from './Page.module.css'

export function Page({ id, children }: { id: string; children: ReactNode }) {
  useSmoothScroll()
  const resumed = useResumed(id)
  return (
    <div className={styles.page} data-resumed={resumed ? '' : undefined}>
      <Scrollbar />
      <main className={styles.main}>{children}</main>
    </div>
  )
}
