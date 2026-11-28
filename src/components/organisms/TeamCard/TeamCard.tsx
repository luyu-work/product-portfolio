import { Image } from '../../atoms/Image/Image'
import { Text } from '../../atoms/Text/Text'
import styles from './TeamCard.module.css'

export type TeamMember = {
  name: string
  role: string
  image: string
}

type TeamCardProps = TeamMember & { className?: string }

export function TeamCard({ name, role, image, className = '' }: TeamCardProps) {
  return (
    <article className={`${styles.card} ${className}`}>
      <div className={styles.image}>
        <Image src={image} alt={name} />
      </div>
      <div className={styles.content}>
        <Text variant="title-m" as="h3">
          {name}
        </Text>
        <Text variant="text-r" tone="secondary" as="p">
          {role}
        </Text>
      </div>
    </article>
  )
}
