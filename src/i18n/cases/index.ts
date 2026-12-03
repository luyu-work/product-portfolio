import { typesetAll } from '../../lib/typeset'
import type { Locale } from '../locales'
import type { CaseStudy, ProjectSlug } from '../types'
import { integration as integrationEn } from './integration.en'
import { integration as integrationRu } from './integration.ru'
import { lm as lmEn } from './lm.en'
import { lm as lmRu } from './lm.ru'
import { stories as storiesEn } from './stories.en'
import { stories as storiesRu } from './stories.ru'
import { voidApp as voidEn } from './void.en'
import { voidApp as voidRu } from './void.ru'
import { x as xEn } from './x.en'
import { x as xRu } from './x.ru'

export const caseStudies: Record<Locale, Record<ProjectSlug, CaseStudy>> = {
  ru: typesetAll({ x: xRu, '1c': integrationRu, stories: storiesRu, lm: lmRu, void: voidRu }, 'ru'),
  en: typesetAll({ x: xEn, '1c': integrationEn, stories: storiesEn, lm: lmEn, void: voidEn }, 'en'),
}
