import type { ReactNode } from 'react'
import { Text } from '../../atoms/Text/Text'
import styles from './DetailSection.module.css'

type DetailSectionProps = { label: string; typed: { delay: number; step: number }; children: ReactNode }

export function DetailSection({ label, typed, children }: DetailSectionProps) {
  return (
    <section className={styles.section}>
      <Text variant="title-m" tone="secondary" as="h4" typed={typed}>
        {label}
      </Text>
      {children}
    </section>
  )
}
