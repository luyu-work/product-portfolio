import type { CaseBlock, CaseSection as Section } from '../../../i18n/types'
import { useInView } from '../../../hooks/useInView'
import { cx } from '../../../lib/cx'
import { Text } from '../../atoms/Text/Text'
import { CaseImage } from '../../molecules/CaseImage/CaseImage'
import { CaseNotes } from '../../molecules/CaseNotes/CaseNotes'
import styles from './CaseSection.module.css'

type CaseSectionProps = Section & { resolve: (image: string) => string }

function Paragraphs({ text }: { text: string[] }) {
  return text.map((paragraph) => (
    <Text key={paragraph} variant="large-text-r" tone="secondary" as="p">
      {paragraph}
    </Text>
  ))
}

function Block({ block, title, resolve }: { block: CaseBlock; title: string; resolve: CaseSectionProps['resolve'] }) {
  if (block.type === 'text') return <Paragraphs text={block.text} />
  if (block.type === 'notes') return <CaseNotes notes={block.notes} />
  return <CaseImage src={resolve(block.image)} alt={title} variant={block.variant} />
}

export function CaseSection({ title, blocks, resolve }: CaseSectionProps) {
  const [ref, visible] = useInView<HTMLElement>()
  const [lead, ...rest] = blocks
  const intro = lead?.type === 'text' ? lead : null
  return (
    <section ref={ref} className={cx(styles.card, styles.section, visible && styles.visible)}>
      <div className={cx(styles.block, styles.head)}>
        <Text variant="title-m" tone="body" as="h2">
          {title}
        </Text>
        {intro && <Paragraphs text={intro.text} />}
      </div>
      {(intro ? rest : blocks).map((block, index) => (
        <div key={index} className={cx(styles.block, styles[block.type])}>
          <Block block={block} title={title} resolve={resolve} />
        </div>
      ))}
    </section>
  )
}
