import { seo } from '../../../seo.config.ts'
import type { Dictionary } from '../../i18n/types'
import voidImage from '../../assets/images/bg-void.webp'
import xImage from '../../assets/images/bg-x.webp'
import lmImage from '../../assets/images/bg-lm.webp'
import integrationImage from '../../assets/images/bg-1c.webp'
import storiesImage from '../../assets/images/bg-sb.webp'
import voidUi from '../../assets/images/ru-void.webp'
import xUi from '../../assets/images/ru-x.webp'
import lmUi from '../../assets/images/ru-lm.webp'
import integrationUi from '../../assets/images/ru-1c.webp'
import storiesUi from '../../assets/images/ru-sb.webp'
import nurtdinovImage from '../../assets/images/nurtdinov.webp'
import denisovImage from '../../assets/images/denisov.webp'
import kharisovImage from '../../assets/images/kharisov.webp'
import avatarImage from '../../assets/images/avatar.webp'

const projectMedia = [
  { slug: 'void', image: voidImage, ui: voidUi },
  { slug: 'x', image: xImage, ui: xUi, size: 'narrow' as const },
  { slug: 'lm', image: lmImage, ui: lmUi, size: 'narrow' as const },
  { slug: '1c', image: integrationImage, ui: integrationUi },
  { slug: 'stories', image: storiesImage, ui: storiesUi },
]

const teamMedia = [{ image: nurtdinovImage }, { image: denisovImage }, { image: kharisovImage }]

export const header = {
  cv: { href: `${import.meta.env.BASE_URL}files/cv-kharisov.pdf`, file: 'cv-kharisov.pdf' },
  telegram: seo.telegram,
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
    hero: { ...dictionary.hero, avatar: avatarImage },
    languageLabel: dictionary.header.languageLabel,
    back: dictionary.header.back,
  }
}
