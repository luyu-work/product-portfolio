import { useEffect, useRef } from 'react'
import { TAB_INTRO_MS } from '../../../config/timing'
import type { Experience } from '../../../content/experience'
import type { contactList } from '../../../content/profile'
import type { Project } from '../../../content/projects'
import { useElapsed } from '../../../hooks/useElapsed'
import { useMediaQuery } from '../../../hooks/useMediaQuery'
import { useI18n } from '../../../i18n/useI18n'
import { whenIdle } from '../../../lib/async'
import { cssVars } from '../../../lib/cssVars'
import { cx } from '../../../lib/cx'
import { preloadImages } from '../../../lib/images'
import { navigate, projectPath } from '../../../lib/router'
import { loadCaseWarmup, loadProjectPage } from '../../../pages/Project/load'
import { CarouselNav } from '../CarouselNav/CarouselNav'
import { ContactList } from '../ContactList/ContactList'
import { ExperienceList } from '../ExperienceList/ExperienceList'
import { ProjectCarousel, type CarouselHandle } from '../ProjectCarousel/ProjectCarousel'
import { ProjectList } from '../ProjectList/ProjectList'
import styles from './ProjectsSection.module.css'
import { SectionTabs } from './SectionTabs'
import { useTabGlide, type TabId } from './useTabGlide'

type ProjectsSectionProps = {
  tabs: Record<TabId, string>
  projects: Project[]
  experience: Experience
  contacts: ReturnType<typeof contactList>
}

export function ProjectsSection({ tabs, projects, experience, contacts }: ProjectsSectionProps) {
  const sectionRef = useRef<HTMLElement>(null)
  const carouselRef = useRef<CarouselHandle>(null)
  const [active, change] = useTabGlide(sectionRef)
  const introDone = useElapsed(() => TAB_INTRO_MS)
  const isStacked = useMediaQuery('(max-width: 480px)')
  const isCases = active === 'cases'
  const { locale } = useI18n()
  const openProject = (card: number) => navigate(projectPath(projects[card].slug))

  useEffect(() => {
    preloadImages(projects.map((item) => item.image))
    const slugs = projects.map((item) => item.slug)
    return whenIdle(() => {
      void loadProjectPage()
      void loadCaseWarmup().then(({ warmCases }) => warmCases(slugs, locale))
    })
  }, [projects, locale])

  return (
    <section ref={sectionRef} className={styles.section} style={cssVars({ '--intro-offset': introDone ? '0ms' : 'var(--intro-content)' })}>
      <div className={styles.title}>
        <SectionTabs tabs={tabs} active={active} onChange={change} />
        <div className={styles.navReveal}>
          <div className={cx(styles.nav, !isCases && styles.navHidden)} inert={!isCases}>
            <CarouselNav onPrev={() => carouselRef.current?.step(-1)} onNext={() => carouselRef.current?.step(1)} />
          </div>
        </div>
      </div>
      <div>
        <h2 className="visually-hidden">{tabs[active]}</h2>
        {isStacked ? (
          isCases && <ProjectList projects={projects} onOpen={openProject} />
        ) : (
          <ProjectCarousel ref={carouselRef} projects={projects} active={isCases} onOpen={openProject} />
        )}
        {active === 'experience' && <ExperienceList {...experience} />}
        {active === 'contacts' && <ContactList contacts={contacts} />}
      </div>
    </section>
  )
}
