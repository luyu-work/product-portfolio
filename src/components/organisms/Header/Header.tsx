import { BackButton } from '../../molecules/BackButton/BackButton'
import { Button } from '../../molecules/Button/Button'
import { LanguageMenu } from '../LanguageMenu/LanguageMenu'
import { useI18n } from '../../../i18n/useI18n'
import type { IconName } from '../../atoms/Icon/Icon'
import styles from './Header.module.css'

type HeaderProps = {
  languageLabel: string
  links: { icon: IconName; title: string; href: string }[]
  back?: { label: string; onClick: () => void }
}

export function Header({ languageLabel, links, back }: HeaderProps) {
  const { locale, setLocale } = useI18n()
  return (
    <header className={styles.header}>
      {back && (
        <div className={styles.back}>
          <BackButton label={back.label} onClick={back.onClick} />
        </div>
      )}
      <LanguageMenu label={languageLabel} locale={locale} onChange={setLocale} />
      {links.map(({ icon, title, href }) => (
        <Button key={title} icon={icon} href={href}>
          {title}
        </Button>
      ))}
    </header>
  )
}
