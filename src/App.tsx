import { useTranslation } from 'react-i18next'
import { languages } from './i18n'

function App() {
  const { t, i18n } = useTranslation()

  return (
    <main>
      <h1>{t('app.title')}</h1>
      <label>
        {t('app.language')}{' '}
        <select
          value={i18n.resolvedLanguage}
          onChange={(e) => i18n.changeLanguage(e.target.value)}
        >
          {languages.map((lng) => (
            <option key={lng} value={lng}>
              {lng.toUpperCase()}
            </option>
          ))}
        </select>
      </label>
    </main>
  )
}

export default App
