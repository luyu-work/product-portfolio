import type { CSSProperties } from 'react'
import type { DetailLabels } from '../../../i18n/types'
import { Image } from '../../atoms/Image/Image'
import { Text } from '../../atoms/Text/Text'
import { DetailSection } from '../../molecules/DetailSection/DetailSection'
import { Metric } from '../../molecules/Metric/Metric'
import { Tag } from '../../molecules/Tag/Tag'
import type { Project } from '../ProjectCarousel/types'
import { SEQUENCE, TYPE } from './config'
import styles from './ProjectDetails.module.css'

type ProjectDetailsProps = { project: Project; labels: DetailLabels }

const at = (delay: number) => ({ '--reveal-delay': `${delay}ms` }) as CSSProperties

export function ProjectDetails({ project, labels }: ProjectDetailsProps) {
  const { title, description, image, details } = project
  return (
    <article className={styles.card}>
      <header className={styles.title}>
        <Text variant="title-m" as="h1" typed={{ delay: SEQUENCE.title, step: TYPE.title }}>
          {title}
        </Text>
        <Text variant="text-r" tone="secondary" as="p" typed={{ delay: SEQUENCE.description, step: TYPE.description }}>
          {description}
        </Text>
      </header>
      <div className={`${styles.media} ${styles.reveal}`} style={at(SEQUENCE.media)}>
        <Image src={image} alt={title} />
      </div>
      {details && (
        <div className={styles.content}>
          <div className={styles.story}>
            <DetailSection label={labels.problem} typed={{ delay: SEQUENCE.problem, step: TYPE.label }}>
              <Text variant="text-r" tone="body" as="p" typed={{ delay: SEQUENCE.problemText, step: TYPE.text, flat: true }}>
                {details.problem}
              </Text>
            </DetailSection>
            <DetailSection label={labels.about} typed={{ delay: SEQUENCE.about, step: TYPE.label }}>
              <Text variant="text-r" tone="body" as="p" typed={{ delay: SEQUENCE.aboutText, step: TYPE.text, flat: true }}>
                {details.about}
              </Text>
            </DetailSection>
          </div>
          <DetailSection label={labels.result} typed={{ delay: SEQUENCE.result, step: TYPE.label }}>
            <ul className={styles.metrics}>
              {details.metrics.map((metric, index) => (
                <li key={metric.value} className={styles.reveal} style={at(SEQUENCE.metric + index * SEQUENCE.metricStep)}>
                  <Metric {...metric} />
                </li>
              ))}
            </ul>
          </DetailSection>
          <DetailSection label={labels.stack} typed={{ delay: SEQUENCE.stack, step: TYPE.label }}>
            <ul className={styles.tags}>
              {details.stack.map((tag, index) => (
                <li key={tag} className={styles.reveal} style={at(SEQUENCE.tag + index * SEQUENCE.tagStep)}>
                  <Tag>{tag}</Tag>
                </li>
              ))}
            </ul>
          </DetailSection>
        </div>
      )}
    </article>
  )
}
