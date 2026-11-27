import { useEffect, useMemo } from 'react'
import { useSmoothScroll } from '../../hooks/useSmoothScroll'
import { useI18n } from '../../i18n/useI18n'
import { goBack, replace } from '../../lib/router'
import { Scrollbar } from '../../components/molecules/Scrollbar/Scrollbar'
import { Header } from '../../components/organisms/Header/Header'
import { ProjectDetails } from '../../components/organisms/ProjectDetails/ProjectDetails'
import { Page } from '../../components/templates/Page/Page'
import { buildContent, header } from '../Home/content'

type ProjectPageProps = { slug: string }

export function ProjectPage({ slug }: ProjectPageProps) {
  useSmoothScroll()
  const { dictionary } = useI18n()
  const { projects, labels, languageLabel, back } = useMemo(() => buildContent(dictionary), [dictionary])
  const project = projects.find((item) => item.slug === slug)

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
    <Page aside={<Scrollbar />}>
      <Header languageLabel={languageLabel} links={header.links} back={{ label: back, onClick: goBack }} />
      <ProjectDetails project={project} labels={labels} />
    </Page>
  )
}
