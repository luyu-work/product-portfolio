import type { Locale } from '../i18n/locales'
import type { Dictionary, ProjectSlug } from '../i18n/types'

export type Project = {
  slug: ProjectSlug
  title: string
  description: string
  shortDescription?: string
  shortUpTo?: 'phone' | 'mobile'
  image: string
  ui?: string
  uiRounded?: boolean
  uiDim?: boolean
  fitCover?: boolean
  blendCover?: boolean
  action: string
  size?: 'wide' | 'narrow'
}

type ProjectMedia = Pick<Project, 'slug' | 'size' | 'uiRounded' | 'uiDim' | 'fitCover' | 'blendCover' | 'shortUpTo'> & { asset: string }

const images = import.meta.glob<string>('../assets/images/*.webp', { eager: true, import: 'default' })
const image = (name: string) => images[`../assets/images/${name}.webp`]

const projectMedia: ProjectMedia[] = [
  { slug: 'x', asset: 'x', size: 'narrow', uiDim: true, fitCover: true },
  { slug: '1c', asset: '1c', uiDim: true },
  { slug: 'stories', asset: 'sb', uiDim: true },
  { slug: 'lm', asset: 'lm', size: 'narrow', uiRounded: true, fitCover: true, shortUpTo: 'mobile' },
  { slug: 'void', asset: 'void', blendCover: true, shortUpTo: 'phone' },
]

export const projectList = (dictionary: Dictionary, locale: Locale): Project[] =>
  projectMedia.map(({ asset, ...media }) => ({
    ...media,
    ...dictionary.projects[media.slug],
    image: image(`bg-${asset}`),
    ui: image(`${locale}-${asset}`),
    action: dictionary.projectAction,
  }))
