import { useInView } from '../../../hooks/useInView'
import { useI18n } from '../../../i18n/useI18n'
import { cx } from '../../../lib/cx'
import { easeInOutCubic } from '../../../lib/easing'
import { smoothScrollTo } from '../../../lib/scroll'
import { readSeconds } from '../../../lib/tokens'
import { BackButton } from '../../molecules/BackButton/BackButton'
import { Button } from '../../molecules/Button/Button'
import styles from './CaseFooter.module.css'

type CaseFooterProps = { onBack: () => void; onNext: () => void }

const scrollTop = () => smoothScrollTo(0, { duration: readSeconds('--duration-scroll-top'), easing: easeInOutCubic })

export function CaseFooter({ onBack, onNext }: CaseFooterProps) {
  const { study } = useI18n().dictionary
  const [ref, visible] = useInView<HTMLElement>('--reveal-margin-edge')
  return (
    <footer ref={ref} className={cx(styles.footer, visible && styles.visible)}>
      <BackButton onClick={onBack} />
      <div className={styles.actions}>
        <Button tone="ghost" iconEnd="arrowUp" onClick={scrollTop}>
          {study.top}
        </Button>
        <Button tone="accent" iconEnd="arrowRight" onClick={onNext}>
          {study.next}
        </Button>
      </div>
    </footer>
  )
}
