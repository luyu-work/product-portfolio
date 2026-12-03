import { useMemo } from 'react'
import avatar from '../assets/images/avatar.webp'
import { useI18n } from '../i18n/useI18n'
import { experienceOf } from './experience'
import { contactList } from './profile'
import { projectList } from './projects'

export function useContent() {
  const { dictionary, locale } = useI18n()
  return useMemo(() => {
    const experience = experienceOf(dictionary, locale)
    return {
      tabs: dictionary.tabs,
      projects: projectList(dictionary, locale),
      experience,
      contacts: contactList(dictionary),
      hero: { ...dictionary.hero, about: dictionary.hero.about.replace('{experience}', experience.total), avatar },
    }
  }, [dictionary, locale])
}
