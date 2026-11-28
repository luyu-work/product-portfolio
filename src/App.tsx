import { lazy, Suspense, useLayoutEffect } from 'react'
import { matchProject, savedScroll, usePath } from './lib/router'
import { Home } from './pages/Home/Home'
import { loadProjectPage } from './pages/Project/load'

const ProjectPage = lazy(() => loadProjectPage().then((module) => ({ default: module.ProjectPage })))

export function App() {
  const path = usePath()
  const slug = matchProject(path)

  useLayoutEffect(() => {
    window.scrollTo(0, savedScroll(path))
  }, [path])

  return slug ? (
    <Suspense fallback={null}>
      <ProjectPage key={slug} slug={slug} />
    </Suspense>
  ) : (
    <Home />
  )
}
