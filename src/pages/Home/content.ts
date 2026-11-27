import { seo } from '../../../seo.config.ts'
import type { Dictionary } from '../../i18n/types'
import voidImage from '../../assets/images/void.webp'
import xImage from '../../assets/images/x.webp'
import storiesImage from '../../assets/images/stories.webp'
import lmImage from '../../assets/images/lm.webp'
import nurtdinovImage from '../../assets/images/nurtdinov.webp'
import denisovImage from '../../assets/images/denisov.webp'
import kharisovImage from '../../assets/images/kharisov.webp'

export const stack = [
  'React',
  'Next.js',
  'Vite',
  'TypeScript',
  'Redux Toolkit',
  'React Native',
  'Electron',
  '.NET',
  'FastAPI',
  'Python',
  'Node.js',
  'PostgreSQL',
  'Supabase',
  'REST',
  'Vercel',
  'WebSocket',
  'Docker Compose',
  'Figma',
]

const projectMedia = [
  { slug: 'void', image: voidImage },
  { slug: 'lm', image: lmImage, size: 'narrow' as const },
  { slug: 'x', image: xImage, size: 'narrow' as const },
  { slug: 'stories', image: storiesImage },
]

const teamMedia = [{ image: nurtdinovImage }, { image: denisovImage }, { image: kharisovImage }]

export const header = {
  links: [
    { icon: 'whatsapp' as const, title: 'WhatsApp', href: 'https://wa.me/' },
    { icon: 'telegram' as const, title: 'Telegram', href: 'https://t.me/' },
  ],
}

export function buildContent(dictionary: Dictionary) {
  return {
    tabs: dictionary.tabs,
    labels: dictionary.detail,
    projects: projectMedia.map((media, index) => ({ ...media, ...dictionary.projects[index], action: dictionary.projectAction })),
    team: teamMedia.map((media, index) => ({ ...media, ...dictionary.team[index] })),
    contacts: [
      { icon: 'telegram' as const, title: dictionary.contacts.telegram, value: 't.me/Evillazy', href: seo.telegram },
      { icon: 'whatsapp' as const, title: dictionary.contacts.whatsapp, value: '+0704 130-802', href: 'https://wa.me/0704130802' },
      { icon: 'gmail' as const, title: dictionary.contacts.email, value: seo.email, href: `mailto:${seo.email}` },
    ],
    hero: { name: seo.name, description: dictionary.hero.description, stackTitle: dictionary.hero.stackTitle },
    languageLabel: dictionary.header.languageLabel,
    back: dictionary.header.back,
  }
}
