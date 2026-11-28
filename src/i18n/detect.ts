import { defaultLocale, isLocale, type Locale } from './locales'

const STORAGE_KEY = 'productfolio-locale'

export function detectLocale(): Locale {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY)
    if (isLocale(saved)) return saved
  } catch {
  }
  const preferred = navigator.languages?.map((language) => language.slice(0, 2).toLowerCase()) ?? []
  return preferred.find(isLocale) ?? defaultLocale
}

export function saveLocale(locale: Locale) {
  try {
    window.localStorage.setItem(STORAGE_KEY, locale)
  } catch {
  }
}
