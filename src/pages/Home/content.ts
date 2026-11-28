import type { Dictionary } from '../../i18n/types'
import { formatDuration, monthsBetween, type MonthStamp } from '../../lib/experience'
import type { Locale } from '../../i18n/locales'
import voidImage from '../../assets/images/bg-void.webp'
import xImage from '../../assets/images/bg-x.webp'
import lmImage from '../../assets/images/bg-lm.webp'
import integrationImage from '../../assets/images/bg-1c.webp'
import storiesImage from '../../assets/images/bg-sb.webp'
import voidUiRu from '../../assets/images/ru-void.webp'
import xUiRu from '../../assets/images/ru-x.webp'
import lmUiRu from '../../assets/images/ru-lm.webp'
import integrationUiRu from '../../assets/images/ru-1c.webp'
import storiesUiRu from '../../assets/images/ru-sb.webp'
import voidUiEn from '../../assets/images/en-void.webp'
import xUiEn from '../../assets/images/en-x.webp'
import lmUiEn from '../../assets/images/en-lm.webp'
import integrationUiEn from '../../assets/images/en-1c.webp'
import storiesUiEn from '../../assets/images/en-sb.webp'
import avatarImage from '../../assets/images/avatar.webp'

const telegram = 'https://t.me/Evillazy'
const email = 'lubu.lanfen@gmail.com'

const jobDates: { start: MonthStamp; end?: MonthStamp }[] = [
  { start: '2026-09' },
  { start: '2025-05', end: '2026-08' },
  { start: '2024-10', end: '2025-03' },
  { start: '2023-09', end: '2024-07' },
]

const projectMedia = [
  { slug: 'void', image: voidImage, ui: { ru: voidUiRu, en: voidUiEn } },
  { slug: 'x', image: xImage, ui: { ru: xUiRu, en: xUiEn }, size: 'narrow' as const },
  { slug: 'lm', image: lmImage, ui: { ru: lmUiRu, en: lmUiEn }, uiRounded: true, size: 'narrow' as const },
  { slug: '1c', image: integrationImage, ui: { ru: integrationUiRu, en: integrationUiEn } },
  { slug: 'stories', image: storiesImage, ui: { ru: storiesUiRu, en: storiesUiEn } },
]

export const header = {
  cv: { href: `${import.meta.env.BASE_URL}files/cv-kharisov.pdf`, file: 'cv-kharisov.pdf' },
  telegram,
}

export function buildContent(dictionary: Dictionary, locale: Locale) {
  const total = formatDuration(jobDates.reduce((sum, { start, end }) => sum + monthsBetween(start, end), 0), locale)
  return {
    tabs: dictionary.tabs,
    labels: dictionary.detail,
    projects: projectMedia.map((media, index) => ({ ...media, ui: media.ui[locale], ...dictionary.projects[index], action: dictionary.projectAction })),
    experience: { ...dictionary.experience, total, jobs: jobDates.map((dates, index) => ({ ...dates, ...dictionary.experience.jobs[index] })) },
    contacts: [
      { icon: 'telegram' as const, title: dictionary.contacts.telegram, value: 't.me/Evillazy', href: telegram },
      { icon: 'whatsapp' as const, title: dictionary.contacts.whatsapp, value: '+996 704 130-802', href: 'https://wa.me/996704130802' },
      { icon: 'gmail' as const, title: dictionary.contacts.email, value: email, href: `mailto:${email}` },
    ],
    hero: { ...dictionary.hero, about: dictionary.hero.about.replace('{experience}', total), avatar: avatarImage },
    languageLabel: dictionary.header.languageLabel,
    back: dictionary.header.back,
  }
}
