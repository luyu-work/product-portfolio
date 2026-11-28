import type { Dictionary } from '../types'

export const en: Dictionary = {
  meta: {
    title: 'Productfolio',
    description: 'We build cloud solutions, mobile and desktop apps. We think the product through from scenario to infrastructure',
    snippet: 'icegrid: development of cloud solutions, mobile and desktop apps. We think the product through from scenario to infrastructure. Cases, team and contacts',
  },
  tabs: { cases: 'Cases', team: 'Experience', contacts: 'Contacts' },
  hero: {
    name: 'Danil Kharisov',
    role: 'Product designer, Middle',
    aboutTitle: 'About me',
    about: 'Based in Bishkek. I specialize in B2B, B2G, B2E and B2C projects. Currently working on a fintech product. 3 years of experience',
    skillsTitle: 'Skills',
    skills: ['B2E', 'B2G', 'B2B', 'B2C', 'A/B tests', 'Usability testing', 'Analytics', 'Metrics', 'Animations', 'Job Story', 'Interviews', 'Hypotheses'],
  },
  header: { languageLabel: 'Change language', back: 'Back', cv: 'Download CV' },
  projectAction: 'Read about the project',
  detail: { about: 'About the project', problem: 'Problem', result: 'Result', stack: 'Stack' },
  projects: [
    {
      title: 'Void',
      description: 'Windows app for real-time call translation via Deepgram and LLM, with reply suggestions',
      details: {
        about: 'Void is a window on top of Meet, Zoom and Discord, hidden from screen sharing. It listens to the other side and translates their speech into Russian sentence by sentence, and on a hotkey it suggests a ready reply in English.',
        problem: 'English at A2 level makes it hard to take part in work calls: while you look up a translation and type a reply by hand, the conversation moves on. What was needed is a translator that works behind the scenes and does not pull attention from the talk.',
        metrics: [{ value: '0.7–1.1 s', caption: 'to the first word of the translation' }, { value: '−71.1%', caption: 'of the time spent preparing a reply' }, { value: '≈$0.29/hour', caption: 'cost of speech recognition' }],
        stack: ['Electron', 'TypeScript', 'React', 'Deepgram', 'Claude', 'WebSocket'],
      },
    },
    { title: 'X', description: 'App for fiat and crypto transfers' },
    { title: 'LM', description: 'P2P messenger for blockages and weak networks' },
    { title: '1C integration', description: 'Contracts, invoices and payments in one window. The module reminds you of deadlines' },
    { title: 'Stories builder', description: 'App that lets managers build promos without developers' },
  ],
  team: [
    { name: 'Danil Nurtdinov', role: 'Fullstack developer and DevOps' },
    { name: 'Igor Denisov', role: 'Designer and web developer' },
    { name: 'Danil Kharisov', role: 'Product designer and mobile developer' },
  ],
  contacts: { telegram: 'Telegram', whatsapp: 'WhatsApp', email: 'Email' },
}
