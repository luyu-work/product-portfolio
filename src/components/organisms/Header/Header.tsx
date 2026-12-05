import { cvOf, telegramUrl } from '../../../content/profile'
import { useI18n } from '../../../i18n/useI18n'
import { cx } from '../../../lib/cx'
import { BackButton } from '../../molecules/BackButton/BackButton'
import { Button } from '../../molecules/Button/Button'
import { LanguageMenu } from '../LanguageMenu/LanguageMenu'
import styles from './Header.module.css'

export function Header({ onBack }: { onBack?: () => void }) {
  const { locale, setLocale, dictionary } = useI18n()
  const { header, contacts } = dictionary
  const cv = cvOf(locale)
  return (
    <header className={styles.header}>
      {onBack && (
        <div className={styles.back}>
          <BackButton onClick={onBack} />
        </div>
      )}
      <LanguageMenu label={header.languageLabel} locale={locale} onChange={setLocale} />
      <div className={cx(onBack && styles.optional)}>
        <Button href={cv.href} download={cv.file}>
          {header.cv}
        </Button>
      </div>
      <Button href={telegramUrl} icon="telegram" tone="accent">
        {contacts.telegram}
      </Button>
    </header>
  )
}
