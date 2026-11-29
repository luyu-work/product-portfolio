import type { Locale } from '../i18n/locales'

const NBSP = ' '
const SHORT_WORD = 3

const particles: Record<Locale, string[]> = { ru: ['же', 'ж', 'ли', 'ль', 'бы', 'б'], en: [] }

const START = String.raw`(?<![\p{L}\p{N}\-'’])`
const shortWord = (locale: Locale) => {
  const skip = particles[locale].length ? `(?!(?:${particles[locale].join('|')}) )` : ''
  return new RegExp(`${START}${skip}(\\p{L}{1,${SHORT_WORD}}) (?=\\S)`, 'gu')
}
const particle = (locale: Locale) =>
  particles[locale].length ? new RegExp(` (${particles[locale].join('|')})(?=[\\s${NBSP}.,!?;:)»]|$)`, 'gu') : null

const NUMBER = new RegExp(String.raw`${START}([+−-]?\p{N}[\p{N}.,\-–]*\p{L}{0,3}%?) (?=\S)`, 'gu')
const SIGN = /([№§]) (?=\p{N})/gu
const DASH = / ([—–-]) /g

export function typeset(text: string, locale: Locale) {
  if (!text.includes(' ')) return text
  const tail = particle(locale)
  let result = text.replace(DASH, `${NBSP}$1 `).replace(SIGN, `$1${NBSP}`).replace(NUMBER, `$1${NBSP}`)
  if (tail) result = result.replace(tail, `${NBSP}$1`)
  return result.replace(shortWord(locale), `$1${NBSP}`)
}

export function typesetAll<T>(value: T, locale: Locale): T {
  if (typeof value === 'string') return typeset(value, locale) as T
  if (Array.isArray(value)) return value.map((item) => typesetAll(item, locale)) as T
  if (value && typeof value === 'object') {
    return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, typesetAll(item, locale)])) as T
  }
  return value
}
