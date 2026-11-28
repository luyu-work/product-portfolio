import { useEffect, useMemo, useState } from 'react'
import { useSmoothScroll } from '../../hooks/useSmoothScroll'
import { useI18n } from '../../i18n/useI18n'
import { Header } from '../../components/organisms/Header/Header'
import { Hero } from '../../components/organisms/Hero/Hero'
import { Scrollbar } from '../../components/molecules/Scrollbar/Scrollbar'
import { ProjectsSection } from '../../components/organisms/ProjectsSection/ProjectsSection'
import { Page } from '../../components/templates/Page/Page'
import { homeMemory } from '../../lib/homeMemory'
import { buildContent, header } from './content'

export function Home() {
  useSmoothScroll()
  const [resumed] = useState(() => homeMemory.seen)
  useEffect(() => {
    homeMemory.seen = true
  }, [])
  const { dictionary, locale } = useI18n()
  const { tabs, projects, experience, contacts, hero, languageLabel } = useMemo(() => buildContent(dictionary, locale), [dictionary, locale])
  return (
    <Page
      resumed={resumed}
      aside={<Scrollbar />}
    >
      <Header languageLabel={languageLabel} cv={header.cv} telegram={header.telegram} />
      <Hero {...hero} />
      <ProjectsSection tabs={tabs} projects={projects} experience={experience} contacts={contacts} />
    </Page>
  )
}
