import type { Dictionary } from '../types'

export const en: Dictionary = {
  meta: { title: 'Productfolio' },
  tabs: { cases: 'Cases', experience: 'Experience', contacts: 'Contacts' },
  hero: {
    name: 'Danil Kharisov',
    role: 'Product designer, Middle',
    aboutTitle: 'About me',
    about: 'Based in Bishkek. I specialize in B2B, B2G, B2E and B2C projects. Currently working on a fintech product. {experience} of experience',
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
    { title: 'X', description: 'A mobile app for sending fiat money and crypto' },
    { title: 'LM', description: 'P2P messenger for blockages and weak networks' },
    { title: '1C integration', description: 'Contracts, invoices and payments in one window. The module reminds you of deadlines' },
    { title: 'Stories builder', description: 'App that lets managers build promo stories without involving developers' },
  ],
  experience: {
    totalLabel: 'Total experience:',
    present: 'present',
    jobs: [
      {
        company: 'Kagan Tech',
        role: 'Product designer',
        location: 'Kyrgyzstan, Bishkek, 115a Sydykova St.',
        duties: ['- designing B2B interfaces for virtualization and monitoring systems and internal B2E services;', '- analyzing ATHT, FRT and ASAT metrics;'],
      },
      {
        company: 'Digital Virtual Assistants',
        role: 'Product designer',
        location: 'Remote',
        duties: [
          '- designing B2B interfaces for virtualization and monitoring systems and internal B2E services;',
          '- analyzing ATHT, FRT and ASAT metrics;',
          '- redesigned the interface of a Zabbix-based monitoring system. The solution passed the Ministry of Digital Development review and became part of a licensed domestic product;',
          '- competitor research and interviews to find phenomena and insights;',
          '- organized and ran A/B tests of hypotheses on interface and platform optimization, which helped attract new clients;',
          '- projected 40% faster work and 17% fewer input errors;',
          '- assembled the data model for handoff to development;',
          '- validated solutions on prototypes and iterated on them based on user feedback',
        ],
      },
      {
        company: 'Tages',
        role: 'UI/UX designer',
        location: 'Bashkortostan, Ufa, 13/2 50-letiya Oktyabrya St.',
        duties: [
          '- designed B2B interfaces for a procurement mobile app and a web stories builder;',
          '- ran usability testing and competitor analysis, wrote job stories and scenarios, prioritized hypotheses with ICE;',
          '- designed the global scenario view for stories with nested transitions;',
          '- after launch, the average time to complete a complex scenario dropped from 25 minutes to 20:16;',
          '- the share of broken links and dead-end buttons dropped from 15% to 2%;',
          '- results confirmed by 7 testing iterations with 2 managers',
        ],
      },
      {
        company: 'ITCode',
        role: 'UI/UX designer',
        location: 'Bashkortostan, Ufa, 54/1 Karaidelskaya St.',
        duties: [
          '- grew the UI kit and moved interfaces to a component approach;',
          '- worked with Element+ and adapted interfaces to technical constraints;',
          '- took part in the B2G projects “103” and “112” and prepared a Proxmox interface for the DevOps team;',
          '- set up collaboration with the frontend team through scenarios',
        ],
      },
    ],
  },
  contacts: { telegram: 'Telegram', whatsapp: 'WhatsApp', email: 'Email' },
}
