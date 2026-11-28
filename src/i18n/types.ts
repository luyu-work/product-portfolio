export type ProjectDetails = {
  about: string
  problem: string
  metrics: { value: string; caption: string }[]
  stack: string[]
}

export type DetailLabels = { about: string; problem: string; result: string; stack: string }

export type Dictionary = {
  meta: { title: string; description: string; snippet: string }
  tabs: { cases: string; team: string; contacts: string }
  hero: { name: string; role: string; aboutTitle: string; about: string; skillsTitle: string; skills: string[] }
  header: { languageLabel: string; back: string; cv: string }
  projectAction: string
  projects: { title: string; description: string; details?: ProjectDetails }[]
  detail: DetailLabels
  team: { name: string; role: string }[]
  contacts: { telegram: string; whatsapp: string; email: string }
}
