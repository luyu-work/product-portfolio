import i18n from 'i18next'
import LanguageDetector from 'i18next-browser-languagedetector'
import { initReactI18next } from 'react-i18next'
import ru from './locales/ru.json'
import en from './locales/en.json'

export const defaultNS = 'translation'
export const resources = {
  ru: { translation: ru },
  en: { translation: en },
} as const

export const languages = Object.keys(resources) as (keyof typeof resources)[]

i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources,
    defaultNS,
    fallbackLng: 'ru',
    supportedLngs: languages,
    nonExplicitSupportedLngs: true,
    interpolation: { escapeValue: false },
    detection: {
      order: ['localStorage', 'navigator'],
      caches: ['localStorage'],
    },
  })

const setHtmlLang = (lng: string) => {
  document.documentElement.lang = lng
}
setHtmlLang(i18n.resolvedLanguage ?? 'ru')
i18n.on('languageChanged', setHtmlLang)

export default i18n
