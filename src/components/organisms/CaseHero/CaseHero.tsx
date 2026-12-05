import { cssVars } from '../../../lib/cssVars'
import { cx } from '../../../lib/cx'
import { Text } from '../../atoms/Text/Text'
import { CaseCover } from '../../molecules/CaseCover/CaseCover'
import { SEQUENCE } from './config'
import styles from './CaseHero.module.css'

const delayed = (ms: number) => cssVars({ '--reveal-delay': `${ms}ms` })

type CaseHeroProps = {
  title: string
  description: string
  cover: { background: string; screen?: string; fit?: boolean; blend?: boolean }
  story?: { title: string; text: string }[]
}

export function CaseHero({ title, description, cover, story }: CaseHeroProps) {
  return (
    <header className={styles.card}>
      <div className={cx(styles.head, styles.reveal)} style={delayed(SEQUENCE.title)}>
        <Text variant="h1" tone="body" as="h1">
          {title}
        </Text>
        <Text variant="large-text-r" tone="secondary" as="p">
          {description}
        </Text>
      </div>
      <div className={cx(styles.media, styles.reveal)} style={delayed(SEQUENCE.cover)}>
        <CaseCover {...cover} alt={title} />
      </div>
      {story && (
        <div className={styles.story}>
          {story.map((item, index) => (
            <section key={item.title} className={cx(styles.column, styles.reveal)} style={delayed(SEQUENCE.story + index * SEQUENCE.storyStep)}>
              <Text variant="title-m" tone="body" as="h2">
                {item.title}
              </Text>
              <Text variant="large-text-r" tone="secondary" as="p">
                {item.text}
              </Text>
            </section>
          ))}
        </div>
      )}
    </header>
  )
}
