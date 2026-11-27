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
  hero: { description: string; stackTitle: string }
  header: { languageLabel: string; back: string }
  projectAction: string
  projects: { title: string; description: string; details?: ProjectDetails }[]
  detail: DetailLabels
  team: { name: string; role: string }[]
  contacts: { telegram: string; whatsapp: string; email: string }
}
