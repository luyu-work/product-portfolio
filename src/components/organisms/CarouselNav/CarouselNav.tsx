import { IconButton } from '../../molecules/IconButton/IconButton'
import { useI18n } from '../../../i18n/useI18n'
import styles from './CarouselNav.module.css'

type CarouselNavProps = { onPrev: () => void; onNext: () => void }

export function CarouselNav({ onPrev, onNext }: CarouselNavProps) {
  const { carousel } = useI18n().dictionary
  return (
    <div className={styles.nav}>
      <IconButton icon="arrowLeft" label={carousel.prev} onClick={onPrev} />
      <IconButton icon="arrowRight" label={carousel.next} onClick={onNext} />
    </div>
  )
}
