import { Button } from '../../molecules/Button/Button'
import { useInView } from '../../../hooks/useInView'
import { cx } from '../../../lib/cx'
import styles from './CaseFooter.module.css'

type CaseFooterProps = {
  back: { label: string; onClick: () => void }
  top: { label: string; onClick: () => void }
  next: { label: string; onClick: () => void }
}

export function CaseFooter({ back, top, next }: CaseFooterProps) {
  const [ref, visible] = useInView<HTMLElement>('--reveal-margin-edge')
  return (
    <footer ref={ref} className={cx(styles.footer, visible && styles.visible)}>
      <Button tone="ghost" icon="arrowLeft" onClick={back.onClick}>
        {back.label}
      </Button>
      <div className={styles.actions}>
        <Button tone="ghost" iconEnd="arrowUp" onClick={top.onClick}>
          {top.label}
        </Button>
        <Button tone="accent" iconEnd="arrowRight" onClick={next.onClick}>
          {next.label}
        </Button>
      </div>
    </footer>
  )
}
