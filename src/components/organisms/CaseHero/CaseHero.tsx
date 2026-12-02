import type { CSSProperties } from 'react'
import { cx } from '../../../lib/cx'
import { Text } from '../../atoms/Text/Text'
import { CaseCover } from '../../molecules/CaseCover/CaseCover'
import { SEQUENCE, TYPE } from './config'
import styles from './CaseHero.module.css'

type CaseHeroProps = {
  title: string
  description: string
  cover: { background: string; screen?: string; fit?: boolean }
  story?: { title: string; text: string }[]
}

const at = (delay: number) => ({ '--reveal-delay': `${delay}ms` }) as CSSProperties

export function CaseHero({ title, description, cover, story }: CaseHeroProps) {
  return (
    <header className={styles.card}>
      <div className={styles.head}>
        <Text variant="h1" tone="body" as="h1" typed={{ delay: SEQUENCE.title, step: TYPE.title }}>
          {title}
        </Text>
        <Text variant="large-text-r" tone="secondary" as="p" typed={{ delay: SEQUENCE.description, step: TYPE.description }}>
          {description}
        </Text>
      </div>
      <div className={cx(styles.media, styles.reveal)} style={at(SEQUENCE.cover)}>
        <CaseCover {...cover} alt={title} />
      </div>
      {story && (
        <div className={styles.story}>
          {story.map((item, index) => {
            const delay = SEQUENCE.story + index * SEQUENCE.storyStep
            return (
              <section key={item.title} className={styles.column}>
                <Text variant="title-m" tone="body" as="h2" typed={{ delay, step: TYPE.label }}>
                  {item.title}
                </Text>
                <Text variant="large-text-r" tone="secondary" as="p" typed={{ delay: delay + SEQUENCE.storyText, step: TYPE.text, flat: true }}>
                  {item.text}
                </Text>
              </section>
            )
          })}
        </div>
      )}
    </header>
  )
}
