import type { Project } from '../../../content/projects'
import { useInView } from '../../../hooks/useInView'
import { cx } from '../../../lib/cx'
import { projectPath } from '../../../lib/router'
import { ProjectCard } from '../ProjectCard/ProjectCard'
import styles from './ProjectList.module.css'

type ProjectListProps = {
  projects: Project[]
  onOpen: (card: number) => void
}

function ProjectListItem({ project, first, onOpen }: { project: Project; first: boolean; onOpen: () => void }) {
  const [ref, visible] = useInView<HTMLLIElement>('--reveal-margin-edge', '--reveal-threshold')
  return (
    <li ref={ref} className={cx(styles.item, (first || visible) && styles.visible)}>
      <a
        className={styles.link}
        href={projectPath(project.slug)}
        onClick={(event) => {
          event.preventDefault()
          onOpen()
        }}
      >
        <ProjectCard {...project} />
      </a>
    </li>
  )
}

export function ProjectList({ projects, onOpen }: ProjectListProps) {
  return (
    <ul className={styles.list}>
      {projects.map((project, card) => (
        <ProjectListItem key={project.slug} project={project} first={card === 0} onOpen={() => onOpen(card)} />
      ))}
    </ul>
  )
}
