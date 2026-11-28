import type { CSSProperties } from 'react'
import { Text } from '../../atoms/Text/Text'
import type { Job } from '../../../i18n/types'
import { useI18n } from '../../../i18n/useI18n'
import { formatDuration, formatPeriod, monthsBetween, type MonthStamp } from '../../../lib/experience'
import styles from './ExperienceList.module.css'

export type Experience = { totalLabel: string; total: string; present: string; jobs: (Job & { start: MonthStamp; end?: MonthStamp })[] }

export function ExperienceList({ totalLabel, total, present, jobs }: Experience) {
  const { locale } = useI18n()
  const months = jobs.map((job) => monthsBetween(job.start, job.end))
  return (
    <div className={styles.list}>
      <p className={`${styles.card} ${styles.total}`} style={{ '--index': 0 } as CSSProperties}>
        <Text variant="title-m" tone="secondary">
          {totalLabel}
        </Text>
        <Text variant="title-m" tone="body">
          {total}
        </Text>
      </p>
      {jobs.map((job, index) => (
        <article key={job.company} className={`${styles.card} ${styles.job}`} style={{ '--index': index + 1 } as CSSProperties}>
          <div className={styles.stack}>
            <Text variant="large-text-r" tone="body" as="p">
              {formatDuration(months[index], locale)}
            </Text>
            <Text variant="caption-r" tone="secondary" as="p">
              {formatPeriod(job.start, job.end, present, locale)}
            </Text>
          </div>
          <div className={styles.content}>
            <div className={styles.stack}>
              <Text variant="title-m" tone="body" as="h3">
                {job.company}
              </Text>
              <p className={styles.meta}>
                <Text variant="caption-r" tone="secondary">
                  {job.role}
                </Text>
                <span className={styles.dot} aria-hidden="true" />
                <Text variant="caption-r" tone="secondary">
                  {job.location}
                </Text>
              </p>
            </div>
            <ul className={styles.duties}>
              {job.duties.map((duty) => (
                <li key={duty}>
                  <Text variant="text-r" tone="secondary">
                    {duty}
                  </Text>
                </li>
              ))}
            </ul>
          </div>
        </article>
      ))}
    </div>
  )
}
