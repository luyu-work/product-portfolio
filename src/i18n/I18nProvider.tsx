import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import { I18nContext } from './I18nContext'
import { detectLocale, saveLocale } from './detect'
import { dictionaries } from './dictionaries'
import type { Locale } from './locales'

function applyMeta(locale: Locale) {
  document.documentElement.lang = locale
  document.title = dictionaries[locale].meta.title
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
