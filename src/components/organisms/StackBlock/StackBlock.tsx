import { TYPED } from '../../../config/timing'
import { cssVars } from '../../../lib/cssVars'
import { Text } from '../../atoms/Text/Text'
import { Tag } from '../../molecules/Tag/Tag'
import styles from './StackBlock.module.css'

type StackBlockProps = { title: string; tags: string[] }

export function StackBlock({ title, tags }: StackBlockProps) {
  return (
    <div className={styles.block}>
      <div className={styles.title}>
        <Text variant="title-m" tone="secondary" as="h2" typed={TYPED.stack}>
          {title}
        </Text>
      </div>
      <ul className={styles.list}>
        {tags.map((tag, index) => (
          <li key={tag} className={styles.item} style={cssVars({ '--index': index })}>
            <Tag>{tag}</Tag>
          </li>
        ))}
      </ul>
    </div>
  )
}
