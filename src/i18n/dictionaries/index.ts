import { typesetAll } from '../../lib/typeset'
import type { Locale } from '../locales'
import type { Dictionary } from '../types'
import { en } from './en'
import { ru } from './ru'

export const dictionaries: Record<Locale, Dictionary> = { ru: typesetAll(ru, 'ru'), en: typesetAll(en, 'en') }
