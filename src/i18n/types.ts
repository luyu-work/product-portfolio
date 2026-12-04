export type CaseNote = string | { text: string; tag?: string; metric?: string; goal?: string; value?: string }

export type CaseBlock =
  | { type: 'text'; text: string[]; link?: { label: string; href: string }; note?: string }
  | { type: 'image'; image: string; variant?: 'chart' | 'screens' | 'filled' | 'solid' | 'window' }
  | { type: 'notes'; notes: CaseNote[]; variant?: 'list' | 'compact' }
  | { type: 'video'; video: string; start?: number; variant?: 'phone' | 'flush' }
  | { type: 'table'; head: string[]; rows: string[][] }

export type CaseSection = { title: string; blocks: CaseBlock[] }

export type ProjectSlug = 'x' | '1c' | 'stories' | 'lm' | 'void'

export type CaseStudy = { cover: string; screen: string; story: { title: string; text: string }[]; sections: CaseSection[] }

export type Job = { company: string; role: string; location: string; duties: string[] }

export type Dictionary = {
  meta: { title: string; description: string }
  tabs: { cases: string; experience: string; contacts: string }
  hero: { name: string; role: string; aboutTitle: string; about: string; skillsTitle: string; skills: string[] }
  header: { languageLabel: string; back: string; cv: string }
  projectAction: string
  carousel: { prev: string; next: string }
  projects: Record<ProjectSlug, { title: string; description: string; shortDescription?: string }>
  study: { top: string; next: string; zoom: string; close: string; expand: string; play: string; pause: string; seek: string; metric: string; goal: string }
  experience: { totalLabel: string; present: string; jobs: Job[] }
  contacts: { telegram: string; whatsapp: string; email: string }
}
