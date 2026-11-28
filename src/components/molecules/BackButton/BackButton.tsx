import { readToken } from '../../../lib/tokens'
import { Icon } from '../../atoms/Icon/Icon'
import { Text } from '../../atoms/Text/Text'
import styles from './BackButton.module.css'

type BackButtonProps = { label: string; onClick: () => void }

export function BackButton({ label, onClick }: BackButtonProps) {
  return (
    <button className={styles.button} type="button" onClick={onClick}>
      <span className={styles.icon}>
        <Icon name="arrowLeft" frame={{ width: readToken('--size-icon'), height: readToken('--size-control') }} />
      </span>
      <Text variant="text-m" tone="inherit">
        {label}
      </Text>
    </button>
  )
}
