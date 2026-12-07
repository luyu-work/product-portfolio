import { Icon } from '../../atoms/Icon/Icon'
import { Image } from '../../atoms/Image/Image'
import { Text } from '../../atoms/Text/Text'
import type { Project } from '../../../content/projects'
import { cx } from '../../../lib/cx'
import styles from './ProjectCard.module.css'

export function ProjectCard({ title, description, shortDescription, shortUpTo, image, ui, uiRounded, uiDim, action, size = 'wide' }: Omit<Project, 'slug' | 'fitCover' | 'blendCover'>) {
  return (
    <article className={cx(styles.card, styles[size])}>
      <div className={styles.action}>
        <span className={styles.label} data-action>
          <span className={styles.text}>
            <span className="type-text-m">
              {[...action].map((char, index) => (
                <span key={index} className={styles.letter} data-letter>
                  {char}
                </span>
              ))}
            </span>
          </span>
          <span className={cx(styles.icon, styles.letter)} data-letter>
            <Icon name="arrowUpRight" />
          </span>
        </span>
      </div>
      <div className={styles.image}>
        <Image src={image} alt="" />
        {ui && <img className={cx(styles.ui, uiRounded && styles.rounded, uiDim && styles.dim)} src={ui} alt={title} decoding="async" data-ui data-dim={uiDim || undefined} />}
      </div>
      <div className={cx(styles.content, shortDescription && shortUpTo && styles[shortUpTo])}>
        <Text variant="title-m" tone="body" as="h3">
          {title}
        </Text>
        <div className={styles.full}>
          <Text variant="text-r" tone="secondary" as="p">
            {description}
          </Text>
        </div>
        {shortDescription && (
          <div className={styles.short}>
            <Text variant="text-r" tone="secondary" as="p">
              {shortDescription}
            </Text>
          </div>
        )}
      </div>
    </article>
  )
}
