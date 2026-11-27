import type { Dictionary } from '../types'

export const en: Dictionary = {
  meta: {
    title: 'Productfolio',
    description: 'We build cloud solutions, mobile and desktop apps. We think the product through from scenario to infrastructure',
    snippet: 'icegrid: development of cloud solutions, mobile and desktop apps. We think the product through from scenario to infrastructure. Cases, team and contacts',
  },
  tabs: { cases: 'Cases', team: 'Team', contacts: 'Contacts' },
  hero: { description: 'We build cloud solutions, mobile and desktop apps. We think the product through from scenario to infrastructure', stackTitle: 'Stack' },
  header: { languageLabel: 'Change language', back: 'Back' },
  projectAction: 'Read about the project',
  detail: { about: 'About the project', problem: 'Problem', result: 'Result', stack: 'Stack' },
  projects: [
    {
      title: 'Void',
      description: 'Windows app that translates calls in real time, with suggested replies',
      details: {
        about: 'Void is a window on top of Meet, Zoom and Discord, hidden from screen sharing. It listens to the other side and translates their speech into Russian sentence by sentence, and on a hotkey it suggests a ready reply in English.',
        problem: 'English at A2 level makes it hard to take part in work calls: while you look up a translation and type a reply by hand, the conversation moves on. What was needed is a translator that works behind the scenes and does not pull attention from the talk.',
        metrics: [{ value: '0.7–1.1 s', caption: 'to the first word of the translation' }, { value: '−71.1%', caption: 'of the time spent preparing a reply' }, { value: '≈$0.29/hour', caption: 'cost of speech recognition' }],
        stack: ['Electron', 'TypeScript', 'React', 'Deepgram', 'Claude', 'WebSocket'],
      },
    },
    { title: 'LM', description: 'P2P messenger where the server only relays messages' },
    { title: 'X', description: 'App for fiat and crypto transfers' },
    { title: 'Stories builder', description: 'App that lets managers build promos without developers' },
  ],
  team: [
    { name: 'Danil Nurtdinov', role: 'Fullstack developer and DevOps' },
    { name: 'Igor Denisov', role: 'Designer and web developer' },
    { name: 'Danil Kharisov', role: 'Product designer and mobile developer' },
  ],
  contacts: { telegram: 'Telegram', whatsapp: 'WhatsApp', email: 'Email' },
}
