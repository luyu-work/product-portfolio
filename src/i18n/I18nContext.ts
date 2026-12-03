import { createContext } from 'react'
import { defaultLocale, type Locale } from './locales'
import { dictionaries } from './dictionaries'
import type { Dictionary } from './types'

export type I18n = { locale: Locale; setLocale: (locale: Locale) => void; dictionary: Dictionary }

export const I18nContext = createContext<I18n>({ locale: defaultLocale, setLocale: () => undefined, dictionary: dictionaries[defaultLocale] })
