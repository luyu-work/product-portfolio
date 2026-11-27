import { IconButton } from '../../molecules/IconButton/IconButton'
import styles from './CarouselNav.module.css'

type CarouselNavProps = { onPrev: () => void; onNext: () => void }

export function CarouselNav({ onPrev, onNext }: CarouselNavProps) {
  return (
    <div className={styles.nav}>
      <IconButton icon="arrowLeft" label="Назад" onClick={onPrev} />
      <IconButton icon="arrowRight" label="Вперед" onClick={onNext} />
    </div>
  )
}
