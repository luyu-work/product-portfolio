import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { TabList } from '../TabList/TabList'
import { CarouselNav } from '../CarouselNav/CarouselNav'
import { ProjectCarousel, type CarouselHandle, type Project } from '../ProjectCarousel/ProjectCarousel'
import { ExperienceList } from '../ExperienceList/ExperienceList'
import { ContactList, type Contact } from '../ContactList/ContactList'
import type { Dictionary } from '../../../i18n/types'
import type { CSSProperties } from 'react'
import gsap from 'gsap'
import { HEIGHT_EASE, TAB_INTRO_MS } from '../../../config/timing'
import { getSmoothScroll } from '../../../hooks/useSmoothScroll'
import { decodeImages } from '../../../lib/decode'
import { whenIdle } from '../../../lib/idle'
import { navigate, projectPath } from '../../../lib/router'
import { loadProjectPage } from '../../../pages/Project/load'
import { readToken } from '../../../lib/tokens'
import styles from './ProjectsSection.module.css'

type TabId = 'cases' | 'experience' | 'contacts'
type Tabs = Record<TabId, string>

type ProjectsSectionProps = {
  tabs: Tabs
  projects: Project[]
  experience: Dictionary['experience']
  contacts: Contact[]
}

export function ProjectsSection({ tabs, projects, experience, contacts }: ProjectsSectionProps) {
  const [active, setActive] = useState<TabId>('cases')
  const carouselRef = useRef<CarouselHandle>(null)
  const [shownTabs, setShownTabs] = useState(tabs)
  const swapping = shownTabs !== tabs
  useEffect(() => {
    if (!swapping) return
    const timer = window.setTimeout(() => setShownTabs(tabs), readToken('--duration-hover'))
    return () => window.clearTimeout(timer)
  }, [swapping, tabs])
  const tabList = (Object.keys(shownTabs) as TabId[]).map((id) => ({ id, label: shownTabs[id] }))
  const isCases = active === 'cases'
  const [intro, setIntro] = useState(true)
  useEffect(() => {
    const timer = window.setTimeout(() => setIntro(false), TAB_INTRO_MS)
    return () => window.clearTimeout(timer)
  }, [])
  const contentRef = useRef<HTMLDivElement>(null)
  useEffect(() => {
    decodeImages(projects.map((item) => item.image))
    return whenIdle(() => void loadProjectPage())
  }, [projects])
  const scrollBefore = useRef(0)

  const previous = useRef<TabId>('cases')

  const change = (next: TabId) => {
    scrollBefore.current = window.scrollY
    setActive(next)
  }

  useLayoutEffect(() => {
    const jump = scrollBefore.current - window.scrollY
    scrollBefore.current = window.scrollY
    getSmoothScroll()?.start()
    const from = previous.current
    previous.current = active
    const page = contentRef.current?.closest('main')
    const smooth = active === 'contacts' || (from === 'experience' && active === 'cases')
    if (!smooth || jump <= 1 || !page) return
    const scroll = getSmoothScroll()
    scroll?.scrollTo(window.scrollY, { immediate: true, force: true })
    const duration = readToken('--duration-height') / 1000
    scroll?.stop()
    gsap.fromTo(
      page,
      { y: -jump },
      { y: 0, duration, ease: HEIGHT_EASE, clearProps: 'transform', onComplete: () => scroll?.start() },
    )
  }, [active])

  return (
    <section
      className={styles.section}
      style={{ '--intro-offset': intro ? 'var(--intro-content)' : '0ms' } as CSSProperties}
    >
      <div className={styles.title}>
        <div className={styles.tabs}>
          <div className={`${styles.tabSwap} ${swapping ? styles.tabSwapOut : ''}`}>
            <TabList tabs={tabList} active={active} onChange={change} />
          </div>
        </div>
        <div className={styles.navReveal}>
          <div className={`${styles.nav} ${isCases ? '' : styles.navHidden}`} inert={!isCases}>
            <CarouselNav onPrev={() => carouselRef.current?.step(-1)} onNext={() => carouselRef.current?.step(1)} />
          </div>
        </div>
      </div>
      <div ref={contentRef}>
        <div>
          <h2 className="visually-hidden">{tabs[active]}</h2>
          <ProjectCarousel ref={carouselRef} projects={projects} active={isCases} onOpen={(card) => navigate(projectPath(projects[card].slug))} />
          {active === 'experience' && <ExperienceList {...experience} />}
          {active === 'contacts' && <ContactList contacts={contacts} />}
        </div>
      </div>
    </section>
  )
}
