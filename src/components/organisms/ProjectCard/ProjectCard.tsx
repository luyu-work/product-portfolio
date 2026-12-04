import { Icon } from '../../atoms/Icon/Icon'
import { Image } from '../../atoms/Image/Image'
import { Text } from '../../atoms/Text/Text'
import type { Project } from '../../../content/projects'
import { cx } from '../../../lib/cx'
import styles from './ProjectCard.module.css'

export function ProjectCard({ title, description, image, ui, uiRounded, uiDim, action, size = 'wide' }: Omit<Project, 'slug' | 'fitCover'>) {
  return (
    <article className={cx(styles.card, styles[size])}>
      <div className={styles.action}>
        <span className={styles.label} data-action>
          <span className={styles.text}>
            <Text variant="text-m" tone="inherit">
              {action}
            </Text>
          </span>
          <span className={styles.icon}>
            <Icon name="arrowUpRight" />
          </span>
        </span>
      </div>
      <div className={styles.image}>
        <Image src={image} alt="" />
        {ui && <img className={cx(styles.ui, uiRounded && styles.rounded, uiDim && styles.dim)} src={ui} alt={title} decoding="async" data-ui data-dim={uiDim || undefined} />}
      </div>
      <div className={styles.content}>
        <Text variant="title-m" tone="body" as="h3">
          {title}
        </Text>
        <Text variant="text-r" tone="secondary" as="p">
          {description}
        </Text>
      </div>
    </article>
  )
}
