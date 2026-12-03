import { caseStudies } from '../../i18n/cases'
import type { Locale } from '../../i18n/locales'
import type { CaseBlock, ProjectSlug } from '../../i18n/types'
import { caseMedia } from '../../lib/caseMedia'
import { fetchImages } from '../../lib/images'

const pictureOf = (block: CaseBlock) => (block.type === 'image' ? [block.image] : block.type === 'video' ? [block.video] : [])

export function warmCases(slugs: ProjectSlug[], locale: Locale) {
  const studies = slugs.map((slug) => ({ study: caseStudies[locale][slug], resolve: (name: string) => caseMedia(slug, name, locale) }))
  const covers = studies.flatMap(({ study, resolve }) => [study.cover, study.screen].map(resolve))
  const pictures = studies.flatMap(({ study, resolve }) => study.sections.flatMap((section) => section.blocks.flatMap(pictureOf)).map(resolve))
  return fetchImages([...covers, ...pictures])
}
