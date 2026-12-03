import { useRef, useState } from 'react'
import { IconButton } from '../../molecules/IconButton/IconButton'
import { MenuItem } from '../../molecules/MenuItem/MenuItem'
import { useDismiss } from '../../../hooks/useDismiss'
import { localeNames, locales, type Locale } from '../../../i18n/locales'
import styles from './LanguageMenu.module.css'

type LanguageMenuProps = { label: string; locale: Locale; onChange: (locale: Locale) => void }

export function LanguageMenu({ label, locale, onChange }: LanguageMenuProps) {
  const [open, setOpen] = useState(false)
  const rootRef = useRef<HTMLDivElement>(null)

  useDismiss(open, rootRef, () => setOpen(false))

  const choose = (next: Locale) => {
    onChange(next)
    setOpen(false)
  }

  return (
    <div className={styles.root} ref={rootRef}>
      <IconButton icon="globe" tone="primary" label={label} expanded={open} onClick={() => setOpen((value) => !value)} />
      <div className={styles.menu} role="menu" aria-label={label} data-open={open} inert={!open}>
        {locales.map((item) => (
          <MenuItem key={item} selected={item === locale} lang={item} onClick={() => choose(item)}>
            {localeNames[item]}
          </MenuItem>
        ))}
      </div>
    </div>
  )
}
