import { useEffect } from 'react'
import { CaseFooter } from '../../components/organisms/CaseFooter/CaseFooter'
import { CaseHero } from '../../components/organisms/CaseHero/CaseHero'
import { CaseSection } from '../../components/organisms/CaseSection/CaseSection'
import { Header } from '../../components/organisms/Header/Header'
import { Page } from '../../components/templates/Page/Page'
import { useContent } from '../../content/useContent'
import { usePageMeta } from '../../hooks/usePageMeta'
import { caseStudies } from '../../i18n/cases'
import { useI18n } from '../../i18n/useI18n'
import { caseMedia, type MediaKind } from '../../lib/caseMedia'
import { goBack, projectPath, replace } from '../../lib/router'
import styles from './Project.module.css'

export function ProjectPage({ slug }: { slug: string }) {
  const { locale } = useI18n()
  const { projects } = useContent()
  const index = projects.findIndex((item) => item.slug === slug)
  const project = projects[index]
  usePageMeta(projectPath(slug).slice(1), project?.title, project?.description)

  useEffect(() => {
    if (!project) replace('/')
  }, [project])

  if (!project) return null

  const study = caseStudies[locale][project.slug]
  const resolve = (name: string, kind?: MediaKind) => caseMedia(slug, name, locale, kind)
  const cover = { background: resolve(study.cover), screen: resolve(study.screen), fit: project.fitCover, blend: project.blendCover }
  const next = projects[(index + 1) % projects.length]

  return (
    <Page id={slug}>
      <Header onBack={goBack} />
      <article className={styles.case}>
        <CaseHero title={project.title} description={project.description} cover={cover} story={study.story} />
        {study.sections.map((section) => (
          <CaseSection key={section.title} {...section} resolve={resolve} />
        ))}
      </article>
      <CaseFooter onBack={goBack} onNext={() => replace(projectPath(next.slug))} />
    </Page>
  )
}
