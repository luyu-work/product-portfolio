import { TeamCard, type TeamMember } from '../TeamCard/TeamCard'
import styles from './TeamGrid.module.css'

type TeamGridProps = { members: TeamMember[] }

const slots = [styles.tall, styles.wide, styles.square]

export function TeamGrid({ members }: TeamGridProps) {
  return (
    <div className={styles.grid}>
      {members.map((member, index) => (
        <TeamCard key={index} {...member} className={`${styles.card} ${slots[index] ?? ''}`} />
      ))}
    </div>
  )
}
