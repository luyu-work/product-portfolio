import type { ReactNode } from 'react'
import styles from './Page.module.css'

type PageProps = { aside?: ReactNode; resumed?: boolean; children: ReactNode }

export function Page({ aside, resumed, children }: PageProps) {
  return (
    <div className={styles.page} data-resumed={resumed ? '' : undefined}>
      {aside}
      <main className={styles.main}>{children}</main>
    </div>
  )
}
