import { Text } from '../../atoms/Text/Text'
import styles from './MenuItem.module.css'

type MenuItemProps = { selected?: boolean; onClick: () => void; lang?: string; children: string }

export function MenuItem({ selected, onClick, lang, children }: MenuItemProps) {
  return (
    <button className={styles.item} type="button" role="menuitemradio" aria-checked={Boolean(selected)} lang={lang} onClick={onClick}>
      <Text variant={selected ? 'text-m' : 'text-r'} tone="inherit">
        {children}
      </Text>
    </button>
  )
}
