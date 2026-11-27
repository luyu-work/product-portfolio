import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import { I18nContext } from './I18nContext'
import { detectLocale, saveLocale } from './detect'
import { dictionaries } from './dictionaries'
import { localeCodes, type Locale } from './locales'

function applyMeta(locale: Locale) {
  const { meta } = dictionaries[locale]
  document.documentElement.lang = localeCodes[locale].lang
  document.title = meta.title
  const set = (selector: string, value: string) => document.head.querySelector(selector)?.setAttribute('content', value)
  set('meta[name="description"]', meta.snippet)
  set('meta[property="og:title"]', meta.title)
  set('meta[property="og:description"]', meta.snippet)
  set('meta[property="og:locale"]', localeCodes[locale].og)
  set('meta[name="twitter:title"]', meta.title)
  set('meta[name="twitter:description"]', meta.snippet)
}

export function I18nProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>(detectLocale)

  useEffect(() => applyMeta(locale), [locale])

  const setLocale = useCallback((next: Locale) => {
    saveLocale(next)
    setLocaleState(next)
  }, [])

  const value = useMemo(() => ({ locale, setLocale, dictionary: dictionaries[locale] }), [locale, setLocale])
  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>
}
