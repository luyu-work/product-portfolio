import { Icon } from '../../atoms/Icon/Icon'
import { Image } from '../../atoms/Image/Image'
import { Text } from '../../atoms/Text/Text'
import { cx } from '../../../lib/cx'
import styles from './ProjectCard.module.css'

type ProjectCardProps = {
  title: string
  description: string
  image: string
  ui?: string
  uiRounded?: boolean
  action: string
  size?: 'wide' | 'narrow'
}

export function ProjectCard({ title, description, image, ui, uiRounded, action, size = 'wide' }: ProjectCardProps) {
  return (
    <article className={`${styles.card} ${styles[size]}`}>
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
        {ui && <img className={cx(styles.ui, uiRounded && styles.rounded)} src={ui} alt={title} decoding="async" data-ui />}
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
