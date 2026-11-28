import { Text } from '../../atoms/Text/Text'
import type { Job } from '../../../i18n/types'
import styles from './ExperienceList.module.css'

type ExperienceListProps = { totalLabel: string; total: string; jobs: Job[] }

export function ExperienceList({ totalLabel, total, jobs }: ExperienceListProps) {
  return (
    <div className={styles.list}>
      <p className={`${styles.card} ${styles.total}`}>
        <Text variant="title-m" tone="secondary">
          {totalLabel}
        </Text>
        <Text variant="title-m" tone="body">
          {total}
        </Text>
      </p>
      {jobs.map((job) => (
        <article key={job.company} className={`${styles.card} ${styles.job}`}>
          <div className={styles.stack}>
            <Text variant="large-text-r" tone="body" as="p">
              {job.duration}
            </Text>
            <Text variant="caption-r" tone="secondary" as="p">
              {job.period}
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
                  <Text variant="text-r" tone="body">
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
