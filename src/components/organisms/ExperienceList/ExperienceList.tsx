import type { Experience } from '../../../content/experience'
import { cssVars } from '../../../lib/cssVars'
import { cx } from '../../../lib/cx'
import { Text } from '../../atoms/Text/Text'
import styles from './ExperienceList.module.css'
import { JobCard } from './JobCard'

export function ExperienceList({ totalLabel, total, present, jobs }: Experience) {
  return (
    <div className={styles.list}>
      <p className={cx(styles.card, styles.total)} style={cssVars({ '--index': 0 })}>
        <Text variant="title-m" tone="secondary">
          {totalLabel}
        </Text>
        <Text variant="title-m" tone="body">
          {total}
        </Text>
      </p>
      {jobs.map((job, index) => (
        <JobCard key={job.company} job={job} present={present} index={index + 1} />
      ))}
    </div>
  )
}
