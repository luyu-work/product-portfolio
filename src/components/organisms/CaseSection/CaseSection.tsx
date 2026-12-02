import type { CaseBlock, CaseSection as Section } from '../../../i18n/types'
import { useInView } from '../../../hooks/useInView'
import type { MediaKind } from '../../../lib/caseMedia'
import { cx } from '../../../lib/cx'
import { Text } from '../../atoms/Text/Text'
import { CaseImage } from '../../molecules/CaseImage/CaseImage'
import { CaseNotes } from '../../molecules/CaseNotes/CaseNotes'
import { CaseTable } from '../../molecules/CaseTable/CaseTable'
import { CaseText } from '../../molecules/CaseText/CaseText'
import { CaseVideo } from '../../molecules/CaseVideo/CaseVideo'
import styles from './CaseSection.module.css'

type CaseSectionProps = Section & { resolve: (name: string, kind?: MediaKind) => string }

function Block({ block, title, resolve }: { block: CaseBlock; title: string; resolve: CaseSectionProps['resolve'] }) {
  if (block.type === 'text') return <CaseText {...block} />
  if (block.type === 'notes') return <CaseNotes notes={block.notes} variant={block.variant} />
  if (block.type === 'table') return <CaseTable head={block.head} rows={block.rows} />
  if (block.type === 'video') return <CaseVideo src={resolve(block.video, 'video')} poster={resolve(block.video)} start={block.start} label={title} variant={block.variant} />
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
        {intro && <CaseText {...intro} />}
      </div>
      {(intro ? rest : blocks).map((block, index) => (
        <div key={index} className={cx(styles.block, styles[block.type], block.type === 'video' && block.variant === 'flush' && styles.flush)}>
          <Block block={block} title={title} resolve={resolve} />
        </div>
      ))}
    </section>
  )
}
