import type { Locale } from '../locales'
import type { Dictionary } from '../types'
import { en } from './en'
import { ru } from './ru'

export const dictionaries: Record<Locale, Dictionary> = { ru, en }
