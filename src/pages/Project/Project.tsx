import { useEffect, useMemo, useState } from 'react'
import { smoothScrollTo, useSmoothScroll } from '../../hooks/useSmoothScroll'
import { useI18n } from '../../i18n/useI18n'
import { caseMedia, type MediaKind } from '../../lib/caseMedia'
import { easeInOutCubic } from '../../lib/easing'
import { goBack, projectPath, replace } from '../../lib/router'
import { projectMemory } from '../../lib/projectMemory'
import { readSeconds } from '../../lib/tokens'
import { Scrollbar } from '../../components/molecules/Scrollbar/Scrollbar'
import { CaseFooter } from '../../components/organisms/CaseFooter/CaseFooter'
import { CaseHero } from '../../components/organisms/CaseHero/CaseHero'
import { CaseSection } from '../../components/organisms/CaseSection/CaseSection'
import { Header } from '../../components/organisms/Header/Header'
import { Page } from '../../components/templates/Page/Page'
import { buildContent, header } from '../Home/content'
import styles from './Project.module.css'

type ProjectPageProps = { slug: string }

const scrollTop = () => smoothScrollTo(0, { duration: readSeconds('--duration-scroll-top'), easing: easeInOutCubic })

export function ProjectPage({ slug }: ProjectPageProps) {
  useSmoothScroll()
  const { dictionary, locale } = useI18n()
  const { projects, languageLabel, back } = useMemo(() => buildContent(dictionary, locale), [dictionary, locale])
  const index = projects.findIndex((item) => item.slug === slug)
  const project = projects[index]
  const [resumed] = useState(() => projectMemory.seen.has(slug))

  useEffect(() => {
    projectMemory.seen.add(slug)
  }, [slug])

  useEffect(() => {
    if (!project) replace('/')
  }, [project])

  useEffect(() => {
    if (!project) return
    const previous = document.title
    document.title = `${project.title} – ${previous}`
    return () => {
      document.title = previous
    }
  }, [project])

  if (!project) return null

  const { study } = project
  const resolve = (name: string, kind?: MediaKind) => caseMedia(slug, name, locale, kind)
  const next = projects[(index + 1) % projects.length]
  const cover = study ? { background: resolve(study.cover), screen: resolve(study.screen), fit: slug === 'x' || slug === 'lm' } : { background: project.image }

  return (
    <Page resumed={resumed} aside={<Scrollbar />}>
      <Header languageLabel={languageLabel} cv={header.cv} telegram={header.telegram} back={{ label: back, onClick: goBack }} />
      <article className={styles.case}>
        <CaseHero title={project.title} description={project.description} cover={cover} story={study?.story} />
        {study?.sections.map((section) => (
          <CaseSection key={section.title} {...section} resolve={resolve} />
        ))}
      </article>
      <CaseFooter
        back={{ label: back, onClick: goBack }}
        top={{ label: dictionary.study.top, onClick: scrollTop }}
        next={{ label: dictionary.study.next, onClick: () => replace(projectPath(next.slug)) }}
      />
    </Page>
  )
}
