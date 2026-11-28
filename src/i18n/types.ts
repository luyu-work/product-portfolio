export type ProjectDetails = {
  about: string
  problem: string
  metrics: { value: string; caption: string }[]
  stack: string[]
}

export type Job = { duration: string; period: string; company: string; role: string; location: string; duties: string[] }

export type DetailLabels = { about: string; problem: string; result: string; stack: string }

export type Dictionary = {
  meta: { title: string }
  tabs: { cases: string; experience: string; contacts: string }
  hero: { name: string; role: string; aboutTitle: string; about: string; skillsTitle: string; skills: string[] }
  header: { languageLabel: string; back: string; cv: string }
  projectAction: string
  projects: { title: string; description: string; details?: ProjectDetails }[]
  detail: DetailLabels
  experience: { totalLabel: string; total: string; jobs: Job[] }
  contacts: { telegram: string; whatsapp: string; email: string }
}
