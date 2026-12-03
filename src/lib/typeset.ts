import type { Locale } from '../i18n/locales'

const NBSP = ' '

const particles: Record<Locale, string[]> = { ru: ['же', 'ж', 'ли', 'ль', 'бы', 'б'], en: [] }
const leading: Record<Locale, string[]> = {
  ru: ['в', 'во', 'к', 'ко', 'с', 'со', 'у', 'о', 'об', 'и', 'а', 'но', 'да', 'не', 'ни', 'на', 'по', 'за', 'из', 'от', 'до', 'для', 'при', 'про', 'без', 'или', 'что', 'чем', 'как'],
  en: ['a', 'A', 'I'],
}
const flags: Record<Locale, string> = { ru: 'giu', en: 'gu' }

const START = String.raw`(?<![\p{L}\p{N}\-'’])`
const SIGN = /([№§]) (?=\p{N})/gu
const DASH = / ([—–-]) /g

function rulesFor(locale: Locale) {
  const words = leading[locale].join('|')
  const tail = particles[locale].join('|')
  return {
    number: new RegExp(String.raw`${START}([+−-]?\p{N}[\p{N}.,\-–]*\p{L}{0,3}%?) (?!(?:${words})(?!\p{L}))(?=\S)`, flags[locale]),
    short: new RegExp(String.raw`${START}(${words}) (?=\S)`, flags[locale]),
    tail: tail ? new RegExp(String.raw` (${tail})(?=[\s.,!?;:)»]|$)`, flags[locale]) : null,
  }
}
const rules: Record<Locale, ReturnType<typeof rulesFor>> = { ru: rulesFor('ru'), en: rulesFor('en') }

export function typeset(text: string, locale: Locale) {
  if (!text.includes(' ')) return text
  const { number, short, tail } = rules[locale]
  const joined = text.replace(DASH, `${NBSP}$1 `).replace(SIGN, `$1${NBSP}`).replace(number, `$1${NBSP}`)
  return (tail ? joined.replace(tail, `${NBSP}$1`) : joined).replace(short, `$1${NBSP}`)
}

export function typesetAll<T>(value: T, locale: Locale): T {
  if (typeof value === 'string') return typeset(value, locale) as T
  if (Array.isArray(value)) return value.map((item) => typesetAll(item, locale)) as T
  if (value && typeof value === 'object') {
    return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, typesetAll(item, locale)])) as T
  }
  return value
}
