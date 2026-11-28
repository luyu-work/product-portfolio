import { useEffect, useMemo, useState } from 'react'
import { useSmoothScroll } from '../../hooks/useSmoothScroll'
import { useI18n } from '../../i18n/useI18n'
import { goBack, replace } from '../../lib/router'
import { projectMemory } from '../../lib/projectMemory'
import { Scrollbar } from '../../components/molecules/Scrollbar/Scrollbar'
import { Header } from '../../components/organisms/Header/Header'
import { ProjectDetails } from '../../components/organisms/ProjectDetails/ProjectDetails'
import { Page } from '../../components/templates/Page/Page'
import { buildContent, header } from '../Home/content'

type ProjectPageProps = { slug: string }

export function ProjectPage({ slug }: ProjectPageProps) {
  useSmoothScroll()
  const { dictionary, locale } = useI18n()
  const { projects, labels, languageLabel, back } = useMemo(() => buildContent(dictionary, locale), [dictionary, locale])
  const project = projects.find((item) => item.slug === slug)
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
    document.title = `${project.title} — ${previous}`
    return () => {
      document.title = previous
    }
  }, [project])

  if (!project) return null

  return (
    <Page resumed={resumed} aside={<Scrollbar />}>
      <Header languageLabel={languageLabel} cv={header.cv} telegram={header.telegram} back={{ label: back, onClick: goBack }} />
      <ProjectDetails project={project} labels={labels} />
    </Page>
  )
}
