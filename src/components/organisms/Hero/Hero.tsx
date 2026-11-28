import { TYPED } from '../../../config/timing'
import { Text } from '../../atoms/Text/Text'
import { StackBlock } from '../StackBlock/StackBlock'
import styles from './Hero.module.css'

type HeroProps = {
  avatar: string
  name: string
  role: string
  aboutTitle: string
  about: string
  skillsTitle: string
  skills: string[]
}

export function Hero({ avatar, name, role, aboutTitle, about, skillsTitle, skills }: HeroProps) {
  return (
    <section className={styles.hero}>
      <div className={styles.head}>
        <img className={styles.avatar} src={avatar} alt={name} decoding="async" />
        <div className={styles.person}>
          <Text variant="h1" as="h1" typed={TYPED.name}>
            {name}
          </Text>
          <Text variant="large-text-r" tone="secondary" as="p" typed={TYPED.role}>
            {role}
          </Text>
        </div>
      </div>
      <div className={styles.row}>
        <div className={styles.about}>
          <Text variant="title-m" tone="secondary" as="h2" typed={TYPED.about}>
            {aboutTitle}
          </Text>
          <Text variant="large-text-r" tone="body" as="p" typed={TYPED.description}>
            {about}
          </Text>
        </div>
        <StackBlock title={skillsTitle} tags={skills} />
      </div>
    </section>
  )
}
