import type { Dictionary } from '../types'

export const en: Dictionary = {
  meta: { title: 'Productfolio', description: 'Portfolio of a product designer based in Bishkek. Case studies of complex B2B systems and fintech products, from crypto transfers to a 1C integration' },
  tabs: { cases: 'Cases', experience: 'Experience', contacts: 'Contacts' },
  hero: {
    name: 'Danil Kharisov',
    role: 'Product designer, Middle',
    aboutTitle: 'About me',
    about: 'Based in Bishkek. I design complex B2B systems and fintech products\n{experience} of experience',
    skillsTitle: 'Skills',
    skills: [
      'Design Systems',
      'A/B Tests',
      'Metrics',
      'UX Tests',
      'UX Research',
      'JTBD',
      'AI Prototyping',
      'Motion',
      'Interviews',
    ],
  },
  carousel: { prev: 'Previous', next: 'Next' },
  header: { languageLabel: 'Change language', back: 'Back', cv: 'Download CV' },
  projectAction: 'Read about the project',
  study: { top: 'Top', next: 'Next case', zoom: 'Open image', close: 'Close', expand: 'Open in system player', play: 'Play', pause: 'Pause', seek: 'Seek', metric: 'Metric', goal: 'Goal' },
  projects: {
    x: { title: 'X', description: 'A mobile app for sending fiat money and crypto' },
    '1c': { title: '1C integration', description: 'Contracts, invoices and UTDs in one window. The module reminds you of deadlines' },
    stories: { title: 'Stories builder', description: 'A builder where managers put together promos without developers' },
    lm: { title: 'LM', description: 'Messenger with no phone number or VPN, works on a weak network', shortDescription: 'Messenger with no number or VPN for weak networks' },
    void: { title: 'Void', description: 'Windows app that translates calls on the fly and suggests an answer from your own notes', shortDescription: 'Translates calls on the fly and suggests replies' },
  },
  experience: {
    totalLabel: 'Total experience:',
    present: 'present',
    jobs: [
      {
        company: 'Kagan Tech',
        role: 'Product designer',
        location: 'Kyrgyzstan, Bishkek, 115a Sydykova St.',
        duties: [
          '- support 4 fintech products of the holding (crypto exchange, brokerage, payments and investing) and the admin panel;',
          '- designed conversion, crypto sending and OTC deals for the web and the mobile app, built the order book;',
          '- worked out a KYC flow for raising limits, after which the user continues from the same place;',
          '- work with a business analyst on organizations for legal entities with employees and access rights, international transfers and a B2B API with key issuance;',
          '- update the design system together with the lead;',
          '- create three.js and canvas 2D animations for landing pages and React prototypes with AI agents',
        ],
      },
      {
        company: 'Digital Virtual Assistants',
        role: 'Product designer',
        location: 'Remote',
        duties: [
          '- redesigned the interface of a Zabbix-based monitoring system, cleared the architecture of excess with the team. The product is listed in the Russian software registry;',
          '- brought contracts, invoices and universal transfer documents into one window with 1C integration, 3 modules and 24 scenarios;',
          '- ran 3 interviews with a manager, described the data model and statuses. Based on the manager’s estimates, set a goal to cut the update of 40+ counterparties from 2 working days to 10 hours;',
          '- designed B2B interfaces for virtualization and internal B2E services;',
          '- analyzed competitors, ran A/B tests and refined prototypes based on user feedback',
        ],
      },
      {
        company: 'Tages',
        role: 'UI/UX designer',
        location: 'Bashkortostan, Ufa, 13/2 50-letiya Oktyabrya St.',
        duties: [
          '- rebuilt the web stories builder, added a structure panel, button labels, a scenario map and an error list;',
          '- over 7 rounds of usability tests the time to build a complex story dropped by 19% (from 25 to 20 minutes), and the share of wrong transitions fell from 4% to zero;',
          '- made screens of a mobile app for B2B procurement;',
          '- studied similar products, wrote job stories and prioritized hypotheses with ICE',
        ],
      },
      {
        company: 'ITCode',
        role: 'UI/UX designer',
        location: 'Bashkortostan, Ufa, 54/1 Karaidelskaya St.',
        duties: [
          '- grew the UI kit on Element Plus and moved interfaces to a component approach;',
          '- took part in the medtech and B2G projects “103” and “112”, both internal systems;',
          '- prepared Proxmox screens for the DevOps team;',
          '- set up collaboration with the frontend team through scenarios',
        ],
      },
    ],
  },
  contacts: { telegram: 'Telegram', whatsapp: 'WhatsApp', email: 'Email' },
}
