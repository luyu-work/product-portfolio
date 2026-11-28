import { BackButton } from '../../molecules/BackButton/BackButton'
import { Button } from '../../molecules/Button/Button'
import { LanguageMenu } from '../LanguageMenu/LanguageMenu'
import { useI18n } from '../../../i18n/useI18n'
import styles from './Header.module.css'

type HeaderProps = {
  languageLabel: string
  cv: { href: string; file: string }
  telegram: string
  back?: { label: string; onClick: () => void }
}

export function Header({ languageLabel, cv, telegram, back }: HeaderProps) {
  const { locale, setLocale, dictionary } = useI18n()
  return (
    <header className={styles.header}>
      {back && (
        <div className={styles.back}>
          <BackButton label={back.label} onClick={back.onClick} />
        </div>
      )}
      <LanguageMenu label={languageLabel} locale={locale} onChange={setLocale} />
      <Button href={cv.href} download={cv.file}>
        {dictionary.header.cv}
      </Button>
      <Button href={telegram} icon="telegram" tone="accent">
        Telegram
      </Button>
    </header>
  )
}
