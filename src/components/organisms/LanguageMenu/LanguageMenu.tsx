import { useEffect, useRef, useState } from 'react'
import { IconButton } from '../../molecules/IconButton/IconButton'
import { MenuItem } from '../../molecules/MenuItem/MenuItem'
import { localeCodes, localeNames, locales, type Locale } from '../../../i18n/locales'
import styles from './LanguageMenu.module.css'

type LanguageMenuProps = { label: string; locale: Locale; onChange: (locale: Locale) => void }

export function LanguageMenu({ label, locale, onChange }: LanguageMenuProps) {
  const [open, setOpen] = useState(false)
  const rootRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    const onPointerDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false)
    }
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return
      setOpen(false)
      rootRef.current?.querySelector('button')?.focus()
    }
    document.addEventListener('pointerdown', onPointerDown)
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('pointerdown', onPointerDown)
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [open])

  const choose = (next: Locale) => {
    onChange(next)
    setOpen(false)
  }

  return (
    <div className={styles.root} ref={rootRef}>
      <IconButton icon="globe" tone="primary" label={label} expanded={open} onClick={() => setOpen((value) => !value)} />
      <div className={styles.menu} role="menu" aria-label={label} data-open={open} inert={!open}>
        {locales.map((item) => (
          <MenuItem key={item} selected={item === locale} lang={localeCodes[item].lang} onClick={() => choose(item)}>
            {localeNames[item]}
          </MenuItem>
        ))}
      </div>
    </div>
  )
}
