export const locales = ['ru', 'en'] as const
export type Locale = (typeof locales)[number]

export const defaultLocale: Locale = 'ru'

export const localeNames: Record<Locale, string> = {
  ru: 'Русский',
  en: 'English',
}

export const localeCodes: Record<Locale, { lang: string; og: string }> = {
  ru: { lang: 'ru', og: 'ru_RU' },
  en: { lang: 'en', og: 'en_US' },
}

export const isLocale = (value: string | null | undefined): value is Locale => locales.includes(value as Locale)
