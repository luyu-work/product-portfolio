import { Header } from '../../components/organisms/Header/Header'
import { Hero } from '../../components/organisms/Hero/Hero'
import { ProjectsSection } from '../../components/organisms/ProjectsSection/ProjectsSection'
import { Page } from '../../components/templates/Page/Page'
import { useContent } from '../../content/useContent'

export function Home() {
  const { hero, ...sections } = useContent()
  return (
    <Page id="home">
      <Header />
      <Hero {...hero} />
      <ProjectsSection {...sections} />
    </Page>
  )
}
