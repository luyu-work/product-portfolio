import { TYPED } from '../../../config/timing'
import { Logo } from '../../atoms/Logo/Logo'
import { Text } from '../../atoms/Text/Text'
import { StackBlock } from '../StackBlock/StackBlock'
import styles from './Hero.module.css'

type HeroProps = { name: string; description: string; stackTitle: string; stack: string[] }

export function Hero({ name, description, stackTitle, stack }: HeroProps) {
  return (
    <section className={styles.hero}>
      <Logo />
      <div className={styles.row}>
        <div className={styles.about}>
          <Text variant="brand" tone="secondary" as="h1" typed={TYPED.name}>
            {name}
          </Text>
          <Text variant="r" as="p" typed={TYPED.description}>
            {description}
          </Text>
        </div>
        <StackBlock title={stackTitle} tags={stack} />
      </div>
    </section>
  )
}
