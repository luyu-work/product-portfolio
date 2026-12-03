import type { Experience } from '../../../content/experience'
import { useI18n } from '../../../i18n/useI18n'
import { cssVars } from '../../../lib/cssVars'
import { cx } from '../../../lib/cx'
import { formatDuration, formatPeriod, monthsBetween } from '../../../lib/experience'
import { Text } from '../../atoms/Text/Text'
import styles from './ExperienceList.module.css'

type JobCardProps = { job: Experience['jobs'][number]; present: string; index: number }

export function JobCard({ job: { company, role, location, duties, start, end }, present, index }: JobCardProps) {
  const { locale } = useI18n()
  return (
    <article className={cx(styles.card, styles.job)} style={cssVars({ '--index': index })}>
      <div className={styles.stack}>
        <Text variant="large-text-r" tone="body" as="p">
          {formatDuration(monthsBetween(start, end), locale)}
        </Text>
        <Text variant="caption-r" tone="secondary" as="p">
          {formatPeriod(start, end, present, locale)}
        </Text>
      </div>
      <div className={styles.content}>
        <div className={styles.stack}>
          <Text variant="title-m" tone="body" as="h3">
            {company}
          </Text>
          <p className={styles.meta}>
            <Text variant="caption-r" tone="secondary">
              {role}
            </Text>
            <span className={styles.dot} aria-hidden="true" />
            <Text variant="caption-r" tone="secondary">
              {location}
            </Text>
          </p>
        </div>
        <ul className={styles.duties}>
          {duties.map((duty) => (
            <li key={duty}>
              <Text variant="text-r" tone="secondary">
                {duty}
              </Text>
            </li>
          ))}
        </ul>
      </div>
    </article>
  )
}
