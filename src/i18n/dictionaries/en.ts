import type { Dictionary } from '../types'
import { integration } from '../cases/integration.en'
import { stories } from '../cases/stories.en'
import { lm } from '../cases/lm.en'
import { voidApp } from '../cases/void.en'
import { x } from '../cases/x.en'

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
  carousel: { prev: 'Previous', next: 'Next' },
  header: { languageLabel: 'Change language', back: 'Back', cv: 'Download CV' },
  projectAction: 'Read about the project',
  study: { top: 'Top', next: 'Next case', zoom: 'Open image', close: 'Close', play: 'Play', pause: 'Pause', seek: 'Seek', metric: 'Metric', goal: 'Goal' },
  projects: [
    { title: 'X', description: 'A mobile app for sending fiat money and crypto', study: x },
    { title: '1C integration', description: 'Contracts, invoices and UTDs in one window. The module reminds you of deadlines', study: integration },
    { title: 'Stories builder', description: 'A builder where managers put together promos without developers', study: stories },
    { title: 'LM', description: 'Messenger with no phone number or VPN, works on a weak network', study: lm },
    { title: 'Void', description: 'Windows app that translates calls on the fly and suggests an answer from your own notes', study: voidApp },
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
