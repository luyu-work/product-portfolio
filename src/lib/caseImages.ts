import type { Locale } from '../i18n/locales'

const images = import.meta.glob<string>('../assets/images/cases/*/*.webp', { eager: true, import: 'default' })

export function caseImage(slug: string, name: string, locale: Locale) {
  const path = (file: string) => `../assets/images/cases/${slug}/${file}.webp`
  return images[path(`${locale}-${name}`)] ?? images[path(name)]
}
